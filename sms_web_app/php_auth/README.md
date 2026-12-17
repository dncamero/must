# CTAS SMS PHP Login Credential Module

This folder is a PHP-ready login and registration module for future XAMPP/Apache deployment.

Important: PHP is not currently installed on this PC, so these files will not run until PHP or XAMPP is installed.

## Files

```text
php_auth/
  auth.php       Shared helpers, JSON database access, session checks
  login.php      Username/password login endpoint
  register.php   User registration endpoint
  session.php    Current logged-in user endpoint
  logout.php     Logout endpoint
  users.json     Local PHP user database
```

## Default Account

```text
username: admin
password: 1234
```

## Run With PHP Built-In Server

PHP was found in this PC at:

```text
C:\xampp\php\php.exe
```

Run:

```powershell
cd C:\Users\dandy\OneDrive\CTAS\sms_desktop\sms_web_app\php_auth
C:\xampp\php\php.exe -S 127.0.0.1:8088
```

or double-click:

```text
C:\Users\dandy\OneDrive\CTAS\sms_desktop\sms_web_app\start-php-auth.bat
```

Then test:

```text
http://127.0.0.1:8088/session.php
```

## Notes

- Passwords are stored with PHP `hash_pbkdf2()` so they can be generated and verified consistently across this module.
- Sessions use PHP native sessions.
- This is separate from the current Node.js web app. Full PHP integration requires converting the main API or placing both apps behind one Apache/Nginx host.
