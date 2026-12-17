package com.tews.smsgateway.v2

import android.content.Context
import org.json.JSONObject
import java.time.OffsetDateTime

object SentSmsStore {
    private const val PREFS = "sent_sms_store"

    @Synchronized
    fun save(
        context: Context,
        requestId: String,
        recipient: String,
        status: String,
        detail: String,
        totalParts: Int = 1,
        sentParts: Int = 0,
        failedParts: Int = 0
    ) {
        val payload = JSONObject()
            .put("request_id", requestId)
            .put("recipient", recipient)
            .put("delivery_status", status)
            .put("detail", detail)
            .put("total_parts", totalParts)
            .put("sent_parts", sentParts)
            .put("failed_parts", failedParts)
            .put("updatedAt", OffsetDateTime.now().toString())
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(requestId, payload.toString())
            .apply()
    }

    @Synchronized
    fun get(context: Context, requestId: String): JSONObject? {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(requestId, null)
        return raw?.let {
            try {
                JSONObject(it)
            } catch (_: Exception) {
                null
            }
        }
    }

    @Synchronized
    fun updatePart(context: Context, requestId: String, recipient: String, partIndex: Int, totalParts: Int, sent: Boolean, detail: String) {
        val current = get(context, requestId) ?: JSONObject()
            .put("request_id", requestId)
            .put("recipient", recipient)
            .put("total_parts", totalParts)
            .put("sent_parts", 0)
            .put("failed_parts", 0)

        val sentParts = current.optInt("sent_parts", 0) + if (sent) 1 else 0
        val failedParts = current.optInt("failed_parts", 0) + if (sent) 0 else 1
        val finalStatus = when {
            failedParts > 0 -> "Failed"
            sentParts >= totalParts -> "Sent"
            else -> "Queued"
        }
        val finalDetail = when {
            failedParts > 0 -> detail
            sentParts >= totalParts -> "Android confirmed SMS sent."
            else -> "Android accepted SMS part ${partIndex + 1} of $totalParts."
        }

        save(context, requestId, recipient, finalStatus, finalDetail, totalParts, sentParts, failedParts)
    }
}
