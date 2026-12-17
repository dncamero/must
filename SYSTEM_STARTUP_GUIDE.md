# CTAS SMS Desktop — System Startup Steps

Use these steps each time you open the CTAS SMS system.

## 1. Prepare the Android gateway phone

1. Turn on the Android phone and make sure the SIM has signal and SMS load/credit.
2. Connect the phone to the computer with a USB cable.
3. If prompted, tap **Allow USB debugging** on the phone.
4. Open **TEWS SMS Gateway V2** on the phone.
5. Grant SMS permissions if requested:
   - Send SMS
   - Receive SMS
   - Read SMS
6. Tap **Start Gateway V2**.

Only one gateway app should be running. Close the legacy gateway app if Gateway V2 is being used.

## 2. Open the desktop system

1. Start **CTAS SMS Desktop** from the desktop shortcut or Start Menu.
   - For the portable version, open `CTAS SMS Desktop-1.0.0-x64-Portable.exe`.
2. Wait for the Dashboard to load.
3. Open **Settings**.

## 3. Configure the gateway

1. Set **Gateway Type** to **Gateway V2 with Inbox** when using TEWS SMS Gateway V2.
2. Confirm the connection values:
   - Gateway Host: `127.0.0.1`
   - Desktop Port: `8787`
   - Android Port: `8080`
3. Confirm that the **Security Token** matches the token configured in the Android gateway.
4. Click **Save Settings**.

## 4. Open the gateway connection

1. In **Settings**, click **Test ADB Connection**.
2. Confirm that the phone is detected and authorized.
3. Click **Start Port Forwarding**.
4. Wait for the success message.
5. Click **Test SMS Gateway**.
6. Confirm the result says **Android gateway is reachable** or **Gateway Ready**.

Port forwarding connects the desktop system to the Android gateway on port `8080` through the desktop port `8787`.

## 5. Verify that the system is ready

Open **Diagnostics** and confirm:

- ADB: **Ready**
- Gateway: **Ready**
- Inbox and Outbox are available
- Gateway Type is correct

Then return to **Dashboard** and confirm:

- Phone: **Connected**
- SIM/Gateway: **Ready**
- Battery information is visible

The system is ready for use when these checks pass.

## 6. If the gateway does not open

1. Confirm the Android gateway app is open and **Start Gateway V2** has been tapped.
2. Confirm the phone is connected by USB and USB debugging is authorized.
3. Confirm only one gateway app is running.
4. In **Settings**, click **Start Port Forwarding** again.
5. Click **Test SMS Gateway** again.
6. If it still fails, check that the ports remain `8787` and `8080`, then reconnect the USB cable and repeat the test.

## 7. Safe shutdown

1. Finish or cancel any pending SMS activity.
2. Close **CTAS SMS Desktop**.
3. Stop the gateway on the phone if the phone will be disconnected or taken out of service.

