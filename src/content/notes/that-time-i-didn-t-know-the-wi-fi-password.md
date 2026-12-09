---
title: That Time I Didn't Know the Wi-Fi Password
description: >-
  How a forgotten Wi-Fi password led me to a simple PowerShell recovery
  approach.
pubDate: 2026-12-09
category: PowerShell
tags:
  - networking
  - powershell
  - windows
  - WI-FI
draft: false
---
## Why I Kept This Script

There was a time when our corporate Wi-Fi still used a shared password, before we switched to certificate-based authentication.

I remember a new hire who needed to connect to the wireless network.

Being the IT guy, you'd think I'd know the Wi-Fi password.

Well, I didn't. Haha.

Luckily, my laptop had already connected to that network, so I knew Windows had the credentials saved somewhere.

I could go through `ncpa.cpl`, open the wireless connection properties, navigate to the Security tab, and reveal the password.

But honestly, that felt like too many clicks.

I figured there had to be an easier way.

That's when I came across a PowerShell approach using Windows' built-in `netsh` utility.

I kept it because it solved a small but annoying problem.

And I figured I probably wasn't the only IT administrator who had forgotten a Wi-Fi password.

## What the Original Script Does

The original script was designed to:

1. Enumerate saved wireless profiles on a Windows computer.
2. Query their stored wireless security information.
3. Extract available saved Wi-Fi passwords.
4. Export the results into a plaintext file.

On my machine, the output location was:

```
C:\Users\YOURUSERNAME\AppData\Local\Temp\Password.txt
```

The script uses the Windows temporary directory rather than requiring a fixed username or custom folder.

### Why export to a file?

Sometimes I don't want to inspect every profile individually.

I just want to find the information I'm looking for without navigating through multiple Windows settings.

Having the results in a file makes them easier to review.

Of course, that also means the file needs to be handled carefully because it may contain actual wireless credentials.

## The PowerShell Approach

Windows includes the `netsh` command-line utility.

For example, this command lists saved Wi-Fi profiles:

```
netsh wlan show profiles
```

Example output:

```
User profiles
-------------
All User Profile : HomeWiFi
All User Profile : GuestWiFi
All User Profile : TestNetwork
```

PowerShell can process this output, extract profile names, and organize the results.

The original utility extends this approach to retrieve stored wireless security information.

For a reusable public example, here's a simple profile-inventory command:

```
netsh wlan show profiles | Select-String "User Profile"
```

This lists matching saved profiles without revealing their credentials.

Without further explanation on the way, here's the exact script i used.

```
netsh wlan show profiles |
Select-String "User Profile" |
ForEach-Object {
    if ($_.Line -and $_.Line -match ":") {
        $profile = ($_.Line -split ":")[1].Trim()

        netsh wlan show profiles name="$profile" key=clear |
        Select-String "Key Content|SSID name"
    }
} | Out-File "$env:TEMP\Password.txt"

Write-Output "[+] Check this file for extracted password: $env:TEMP\Password.txt"
```

## When This Is Useful

This approach can be helpful when:

- You've forgotten the password for a network you manage.
- You're troubleshooting saved wireless profiles.
- You need to reconnect an authorized device.
- You want to inspect wireless configuration information already stored in Windows.

## Things Worth Knowing

### Not all wireless profiles contain recoverable passwords

Enterprise networks may use certificates or other authentication mechanisms instead of shared Wi-Fi passwords.

### Windows permissions matter

Access to stored wireless security information depends on the profile, authentication method, and permissions available.

### Plaintext output requires care

The original script exports sensitive information to a text file.

That file should not be uploaded to GitHub, attached to support tickets, or left somewhere other users can access it.

### This isn't a password-cracking tool

The approach works with information already stored by Windows. It doesn't discover unknown passwords or bypass wireless encryption.

## What I Learned

Sometimes the most useful scripts aren't complicated.

They're just shortcuts for things you already know how to do.

In this case, I wasn't trying to build a wireless management application.

I just wanted a quicker way to retrieve information that Windows had already saved.

And honestly, that's how a lot of my PowerShell experiments begin.

Something takes too many clicks, I wonder whether PowerShell can make it easier, and suddenly I have another script in my collection.

## Final Thoughts

I'm sharing this experience because I'm probably not the only person who's forgotten a Wi-Fi password.

Sometimes you don't need another application or a complicated solution.

You just need to know where Windows stores the information and which built-in tools can help.

**Review what you're running, understand what information you're accessing, and use it at your own risk.**