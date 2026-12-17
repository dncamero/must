package com.tews.smsgateway.v2

import android.content.Context
import android.provider.Telephony
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.OffsetDateTime

data class ReceivedSms(
    val id: String,
    val sender: String,
    val message: String,
    val receivedAt: String,
    val status: String = "Unread"
)

object ReceivedSmsStore {
    private const val PREFS = "received_sms_store"
    private const val KEY_MESSAGES = "messages"
    private const val MAX_MESSAGES = 500

    @Synchronized
    fun add(context: Context, sender: String, message: String) {
        val now = OffsetDateTime.now().toString()
        val item = JSONObject()
            .put("id", "rx-${System.currentTimeMillis()}-${sender.filter { it.isDigit() }.takeLast(10)}")
            .put("sender", sender)
            .put("message", message)
            .put("receivedAt", now)
            .put("status", "Unread")

        val messages = readArray(context)
        val next = JSONArray()
        next.put(item)
        for (index in 0 until minOf(messages.length(), MAX_MESSAGES - 1)) {
            next.put(messages.getJSONObject(index))
        }
        writeArray(context, next)
    }

    @Synchronized
    fun list(context: Context): JSONArray = readArray(context)

    @Synchronized
    fun listMerged(context: Context): JSONArray {
        val merged = JSONArray()
        val seen = mutableSetOf<String>()

        fun addUnique(item: JSONObject) {
            val key = listOf(
                item.optString("sender"),
                item.optString("message"),
                item.optString("receivedAt")
            ).joinToString("|").lowercase()
            if (seen.add(key)) {
                merged.put(item)
            }
        }

        val stored = readArray(context)
        for (index in 0 until stored.length()) {
            addUnique(stored.getJSONObject(index))
        }

        val inbox = readDeviceInbox(context)
        for (index in 0 until inbox.length()) {
            addUnique(inbox.getJSONObject(index))
        }

        return merged
    }

    @Synchronized
    fun markRead(context: Context, ids: Set<String>) {
        val messages = readArray(context)
        val next = JSONArray()
        for (index in 0 until messages.length()) {
            val item = messages.getJSONObject(index)
            if (ids.contains(item.optString("id"))) {
                item.put("status", "Read")
            }
            next.put(item)
        }
        writeArray(context, next)
    }

    private fun readArray(context: Context): JSONArray {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_MESSAGES, "[]")
        return try {
            JSONArray(raw)
        } catch (_: Exception) {
            JSONArray()
        }
    }

    private fun readDeviceInbox(context: Context): JSONArray {
        val result = JSONArray()
        val projection = arrayOf(
            Telephony.Sms._ID,
            Telephony.Sms.ADDRESS,
            Telephony.Sms.BODY,
            Telephony.Sms.DATE,
            Telephony.Sms.READ
        )
        val formatter = DateTimeFormatter.ISO_OFFSET_DATE_TIME.withZone(ZoneId.systemDefault())
        val cursor = try {
            context.contentResolver.query(
                Telephony.Sms.Inbox.CONTENT_URI,
                projection,
                null,
                null,
                "${Telephony.Sms.DATE} DESC"
            )
        } catch (_: SecurityException) {
            null
        } catch (_: Exception) {
            null
        } ?: return result

        cursor.use {
            val idIndex = it.getColumnIndex(Telephony.Sms._ID)
            val senderIndex = it.getColumnIndex(Telephony.Sms.ADDRESS)
            val bodyIndex = it.getColumnIndex(Telephony.Sms.BODY)
            val dateIndex = it.getColumnIndex(Telephony.Sms.DATE)
            val readIndex = it.getColumnIndex(Telephony.Sms.READ)
            var count = 0
            while (it.moveToNext() && count < MAX_MESSAGES) {
                val id = if (idIndex >= 0) it.getString(idIndex) else "${System.currentTimeMillis()}-$count"
                val sender = if (senderIndex >= 0) it.getString(senderIndex).orEmpty() else ""
                val body = if (bodyIndex >= 0) it.getString(bodyIndex).orEmpty() else ""
                val dateMs = if (dateIndex >= 0) it.getLong(dateIndex) else System.currentTimeMillis()
                val isRead = if (readIndex >= 0) it.getInt(readIndex) == 1 else false
                if (sender.isNotBlank() && body.isNotBlank()) {
                    result.put(
                        JSONObject()
                            .put("id", "device-inbox-$id")
                            .put("sender", sender)
                            .put("message", body)
                            .put("receivedAt", formatter.format(Instant.ofEpochMilli(dateMs)))
                            .put("status", if (isRead) "Read" else "Unread")
                    )
                    count += 1
                }
            }
        }

        return result
    }

    private fun writeArray(context: Context, messages: JSONArray) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_MESSAGES, messages.toString())
            .apply()
    }
}
