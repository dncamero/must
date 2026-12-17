package com.tews.smsgateway.v2

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

class IncomingSmsReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            return
        }

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        val grouped = linkedMapOf<String, StringBuilder>()
        messages.forEach { sms ->
            val sender = sms.displayOriginatingAddress ?: sms.originatingAddress ?: ""
            if (sender.isNotBlank()) {
                grouped.getOrPut(sender) { StringBuilder() }.append(sms.messageBody ?: "")
            }
        }

        grouped.forEach { (sender, body) ->
            val message = body.toString().trim()
            if (message.isNotBlank()) {
                ReceivedSmsStore.add(context.applicationContext, sender, message)
            }
        }
    }
}
