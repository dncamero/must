package com.tews.smsgateway.v2

import android.app.Activity
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.SmsManager

class SmsSentReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val requestId = intent.getStringExtra(EXTRA_REQUEST_ID).orEmpty()
        val recipient = intent.getStringExtra(EXTRA_RECIPIENT).orEmpty()
        val partIndex = intent.getIntExtra(EXTRA_PART_INDEX, 0)
        val totalParts = intent.getIntExtra(EXTRA_TOTAL_PARTS, 1)
        if (requestId.isBlank()) {
            return
        }

        val sent = resultCode == Activity.RESULT_OK
        SentSmsStore.updatePart(
            context,
            requestId,
            recipient,
            partIndex,
            totalParts,
            sent,
            resultDetail(resultCode)
        )
    }

    private fun resultDetail(code: Int): String {
        return when (code) {
            Activity.RESULT_OK -> "Android confirmed SMS sent."
            SmsManager.RESULT_ERROR_GENERIC_FAILURE -> "Android SMS failed: generic failure."
            SmsManager.RESULT_ERROR_NO_SERVICE -> "Android SMS failed: no cellular service."
            SmsManager.RESULT_ERROR_NULL_PDU -> "Android SMS failed: null PDU."
            SmsManager.RESULT_ERROR_RADIO_OFF -> "Android SMS failed: radio is off."
            else -> "Android SMS failed with result code $code."
        }
    }

    companion object {
        const val ACTION_SMS_SENT = "com.tews.smsgateway.v2.SMS_SENT"
        const val EXTRA_REQUEST_ID = "request_id"
        const val EXTRA_RECIPIENT = "recipient"
        const val EXTRA_PART_INDEX = "part_index"
        const val EXTRA_TOTAL_PARTS = "total_parts"
    }
}
