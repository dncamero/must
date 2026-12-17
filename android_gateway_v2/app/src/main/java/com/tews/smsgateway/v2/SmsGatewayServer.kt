package com.tews.smsgateway.v2

import android.content.Context
import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.telephony.SubscriptionManager
import android.telephony.SmsManager
import fi.iki.elonen.NanoHTTPD
import org.json.JSONArray
import org.json.JSONObject

class SmsGatewayServer(
    private val context: Context,
    port: Int = 8080,
    private val token: String = "TEWS_SECRET_123"
) : NanoHTTPD(port) {

    override fun serve(session: IHTTPSession): Response {
        if (!isAuthorized(session)) {
            return json(401, JSONObject().put("status", "UNAUTHORIZED").put("detail", "Invalid gateway token."))
        }

        return try {
            when {
                session.method == Method.GET && session.uri == "/health" -> handleHealth()
                session.method == Method.POST && session.uri == "/send-sms" -> handleSendSms(session)
                session.method == Method.GET && session.uri == "/sms-status" -> handleSmsStatus(session)
                session.method == Method.GET && session.uri == "/received-sms" -> handleReceivedSms()
                session.method == Method.POST && session.uri == "/received-sms/mark-read" -> handleMarkRead(session)
                else -> json(404, JSONObject().put("status", "NOT_FOUND").put("detail", "Endpoint not found."))
            }
        } catch (error: Exception) {
            json(500, JSONObject().put("status", "GATEWAY_ERROR").put("detail", error.message ?: "Gateway error."))
        }
    }

    private fun handleHealth(): Response {
        return json(
            200,
            JSONObject()
                .put("status", "OK")
                .put("detail", "Gateway V2 running")
                .put("version", "2.0.0")
                .put("inbox", true)
                .put("sim_number", simNumber())
        )
    }

    private fun simNumber(): String {
        return try {
            val manager = context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as? SubscriptionManager
                ?: return ""
            manager.activeSubscriptionInfoList
                ?.asSequence()
                ?.mapNotNull { subscription ->
                    subscription.number
                        ?.trim()
                        ?.takeIf { it.isNotBlank() }
                }
                ?.firstOrNull()
                .orEmpty()
        } catch (_: SecurityException) {
            ""
        } catch (_: Exception) {
            ""
        }
    }

    private fun handleSendSms(session: IHTTPSession): Response {
        val payload = readJsonBody(session)
        val requestId = payload.optString("request_id", "REQ-${System.currentTimeMillis()}")
        val recipient = payload.optString("recipient").trim()
        val message = payload.optString("message").trim()

        if (recipient.isBlank() || message.isBlank()) {
            return json(400, JSONObject().put("status", "INVALID_SMS").put("detail", "Recipient and message are required."))
        }

        val smsManager = SmsManager.getDefault()
        val parts = smsManager.divideMessage(message)
        val sentIntents = ArrayList<PendingIntent>()
        for (index in parts.indices) {
            val intent = Intent(context, SmsSentReceiver::class.java)
                .setAction(SmsSentReceiver.ACTION_SMS_SENT)
                .putExtra(SmsSentReceiver.EXTRA_REQUEST_ID, requestId)
                .putExtra(SmsSentReceiver.EXTRA_RECIPIENT, recipient)
                .putExtra(SmsSentReceiver.EXTRA_PART_INDEX, index)
                .putExtra(SmsSentReceiver.EXTRA_TOTAL_PARTS, parts.size)
            sentIntents.add(
                PendingIntent.getBroadcast(
                    context,
                    "${requestId}_$index".hashCode(),
                    intent,
                    pendingIntentFlags()
                )
            )
        }

        SentSmsStore.save(context, requestId, recipient, "Queued", "SMS accepted by Android SmsManager.", parts.size)
        smsManager.sendMultipartTextMessage(recipient, null, parts, sentIntents, null)

        return json(
            200,
            JSONObject()
                .put("status", "QUEUED")
                .put("delivery_status", "Queued")
                .put("detail", "SMS accepted by Gateway V2.")
                .put("request_id", requestId)
                .put("device", android.os.Build.MODEL ?: "Android")
        )
    }

    private fun pendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    private fun handleSmsStatus(session: IHTTPSession): Response {
        val requestId = session.parameters["request_id"]?.firstOrNull().orEmpty()
        if (requestId.isBlank()) {
            return json(400, JSONObject().put("status", "INVALID_REQUEST").put("detail", "request_id is required."))
        }

        val status = SentSmsStore.get(context, requestId)
        return if (status == null) {
            json(404, JSONObject().put("status", "NOT_FOUND").put("detail", "Request ID was not found."))
        } else {
            json(200, JSONObject(status.toString()).put("status", "OK"))
        }
    }

    private fun handleReceivedSms(): Response {
        return json(
            200,
            JSONObject()
                .put("status", "OK")
                .put("detail", "Received SMS loaded.")
                .put("messages", ReceivedSmsStore.listMerged(context))
        )
    }

    private fun handleMarkRead(session: IHTTPSession): Response {
        val payload = readJsonBody(session)
        val ids = mutableSetOf<String>()
        if (payload.has("id")) {
            ids.add(payload.optString("id"))
        }
        val idArray = payload.optJSONArray("ids") ?: JSONArray()
        for (index in 0 until idArray.length()) {
            ids.add(idArray.optString(index))
        }
        ReceivedSmsStore.markRead(context, ids.filter { it.isNotBlank() }.toSet())
        return json(200, JSONObject().put("status", "OK").put("detail", "Received SMS marked read."))
    }

    private fun isAuthorized(session: IHTTPSession): Boolean {
        if (token.isBlank()) {
            return true
        }
        val auth = session.headers["authorization"] ?: session.headers["Authorization"] ?: ""
        return auth == "Bearer $token"
    }

    private fun readJsonBody(session: IHTTPSession): JSONObject {
        val body = mutableMapOf<String, String>()
        session.parseBody(body)
        val raw = body["postData"] ?: "{}"
        return JSONObject(raw)
    }

    private fun json(httpStatus: Int, body: JSONObject): Response {
        val status = Response.Status.lookup(httpStatus)
        return newFixedLengthResponse(status, "application/json", body.toString())
    }
}
