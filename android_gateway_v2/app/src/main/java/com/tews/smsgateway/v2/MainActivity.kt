package com.tews.smsgateway.v2

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : Activity() {
    private var server: SmsGatewayServer? = null
    private lateinit var statusText: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestSmsPermissions()
        setContentView(buildLayout())
    }

    override fun onDestroy() {
        server?.stop()
        server = null
        super.onDestroy()
    }

    private fun buildLayout(): LinearLayout {
        statusText = TextView(this).apply {
            text = "Gateway V2 stopped"
            textSize = 18f
            gravity = Gravity.CENTER
        }

        val startButton = Button(this).apply {
            text = "Start Gateway V2"
            setOnClickListener { startGateway() }
        }
        val stopButton = Button(this).apply {
            text = "Stop Gateway"
            setOnClickListener { stopGateway() }
        }

        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(48, 48, 48, 48)
            addView(statusText)
            addView(startButton)
            addView(stopButton)
        }
    }

    private fun startGateway() {
        if (server != null) {
            statusText.text = "Gateway V2 already running on port 8080"
            return
        }

        try {
            server = SmsGatewayServer(applicationContext).also { it.start() }
            statusText.text = "Gateway V2 running on port 8080"
        } catch (error: Exception) {
            server = null
            statusText.text = "Start failed: ${error.message}"
        }
    }

    private fun stopGateway() {
        server?.stop()
        server = null
        statusText.text = "Gateway V2 stopped"
    }

    private fun requestSmsPermissions() {
        val permissions = arrayOf(
            Manifest.permission.SEND_SMS,
            Manifest.permission.RECEIVE_SMS,
            Manifest.permission.READ_SMS,
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.READ_PHONE_NUMBERS
        )
        val missing = permissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, missing.toTypedArray(), 1001)
        }
    }
}
