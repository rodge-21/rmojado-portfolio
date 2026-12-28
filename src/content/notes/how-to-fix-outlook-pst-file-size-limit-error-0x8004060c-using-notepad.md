---
title: How to Fix Outlook PST File Size Limit Error (0x8004060C) Using Notepad
description: >-
  Fix Outlook PST file size limit errors using Notepad. Create a simple .reg
  file, apply it to the affected Windows user, and restart Outlook.
pubDate: 2026-12-28
categories:
  - Troubleshooting
  - Tutorials
tags:
  - Outlook
  - Microsoft Office
coverImage: /uploads/5360de2d-f732-435a-bdb1-8c6dfbb1ac3d.png
downloadUrl: https://github.com/rodge-21/Tech_notes_downloadables/releases/download/outlook-pst-fix-v1.0.0/OutlookPSTFix.reg
draft: false
---
## Quick Fix: Increase the Outlook PST File Size Limit

If Microsoft Outlook has stopped accepting additional data because its PST or OST file reached the configured size limit, you can increase that limit by creating a simple registry file using **Windows Notepad**.

You don't need to manually navigate through Windows Registry Editor.

### Here's the fix:

1. Open **Notepad**.
2. Copy and paste the registry configuration below.
3. Save the file as `OutlookPSTFix.reg`, selecting **All Files (*.*)** as the file type.
4. Double-click the `.reg` file while signed in as the affected Windows user. **Do not run it as administrator using another account.**
5. Accept the Windows Registry confirmation prompt.
6. Completely close and reopen Microsoft Outlook.

### Copy This Registry Configuration

```
Windows Registry Editor Version 5.00
 
[HKEY_CURRENT_USER\Software\Microsoft\Office\16.0\Outlook\PST]
"WarnLargeFileSize"=dword:f3cf3cf2
"MaxLargeFileSize"=dword:ffffffff
```

> **Important:** This workaround increases the configured local Outlook data file size limit. It does not increase mailbox quotas enforced by Microsoft Exchange, Exchange Online, or other email providers.

The registry values above permit an extremely large Outlook data file, theoretically approaching 4 TiB. These are the values I used successfully in previous troubleshooting, not recommended target sizes for normal Outlook operation.

**Before applying the fix:** Back up the affected Outlook data file and any existing registry values. Only use this workaround when the local data file size limit is the confirmed problem.

---

## What Is Outlook's Default PST File Size Limit?

Microsoft Outlook has a default maximum size for PST and OST files.

The limit depends on the Outlook version and data file format.

| Outlook version | Default maximum size |
| --------------------------------- | -------------------- |
| Outlook 2003 | 20 GB |
| Outlook 2007 | 20 GB |
| Outlook 2010 | 50 GB |
| Outlook 2013 | 50 GB |
| Outlook 2016 | 50 GB |
| Outlook 2019 | 50 GB |
| Outlook 2021 | 50 GB |
| Classic Outlook for Microsoft 365 | 50 GB |

These limits apply to Unicode-format Outlook data files. Older ANSI-format PST files have a maximum size of approximately 2 GB.

Microsoft documents the following default settings for Outlook 2010, 2013, and 2016:

| Registry value | Default |
| ------------------- | ------- |
| `MaxLargeFileSize` | 50 GB |
| `WarnLargeFileSize` | 47.5 GB |

The `WarnLargeFileSize` setting controls the amount of data that can be stored before Outlook stops allowing additional content to be added.

Despite its name, this setting does not display an advance warning notification.

**Reference:** [Microsoft Learn: Configure the size limit for both .pst and .ost files in Outlook](https://learn.microsoft.com/en-us/microsoft-365-apps/outlook/data-files/configure-size-limit-outlook-data-files)

---

## Which Outlook Versions Support This Fix?

The registry configuration provided in this article uses:

```
HKEY_CURRENT_USER\Software\Microsoft\Office\16.0\Outlook\PST
```

The `16.0` registry path applies to the following classic Outlook versions:

- Microsoft Outlook 2016
- Microsoft Outlook 2019
- Microsoft Outlook 2021
- Classic Outlook for Microsoft 365

The same registry-based approach is also available for older Outlook versions, but the Office version number must be changed.

| Outlook version | Registry version |
| --------------------------------------- | ---------------- |
| Outlook 2003 | `11.0` |
| Outlook 2007 | `12.0` |
| Outlook 2010 | `14.0` |
| Outlook 2013 | `15.0` |
| Outlook 2016 and later classic versions | `16.0` |

For example, Outlook 2013 uses:

```
HKEY_CURRENT_USER\Software\Microsoft\Office\15.0\Outlook\PST
```

**Important:** The provided `.reg` file is intended for classic Outlook using the `16.0` registry path.

Older Outlook versions have different default limits and compatibility considerations. Do not assume the same extremely large values are appropriate for every version.

This workaround does not apply to the **new Outlook for Windows** in the same way.

---

## The Problem: Outlook Error 0x8004060C

When an Outlook data file reaches its configured maximum size, users may encounter the following error during Send/Receive:

```
Task reported error (0x8004060C):
 
The message store has reached its maximum size.
To reduce the amount of data in this message store,
select some items that you no longer need,
permanently (shift + del) delete them.
```

This error may appear in the **Outlook Send/Receive Progress** window.

When the local Outlook data file reaches its configured size limit, Outlook may be unable to:

- Download additional messages into the affected data file.
- Move or copy messages into the file.
- Store additional Outlook items.
- Complete certain Send/Receive operations.

### PST vs. OST Files

Outlook commonly uses two types of data files.

**PST (Personal Storage Table)**

PST files are commonly used for:

- POP email accounts.
- Local Outlook archives.
- Exported mailbox data.
- Manually created Outlook data files.

**OST (Offline Storage Table)**

OST files are commonly used for:

- Cached Exchange mailboxes.
- Microsoft 365 accounts configured in classic Outlook.
- Offline access to synchronized mailbox content.

Although PST and OST files serve different purposes, Microsoft documents the `MaxLargeFileSize` and `WarnLargeFileSize` registry values for controlling the size of Unicode-format PST and OST files.

**Note:** Error `0x8004060C` does not automatically prove that the local PST or OST file is the cause. Check the actual data file size and mailbox configuration before applying the workaround.

---

## Step-by-Step Instructions

### Step 1: Open Windows Notepad

On the affected computer:

1. Press `Windows + R`.
2. Type `notepad`.
3. Press **Enter**.

You don't need to launch Notepad with administrator privileges.

### Step 2: Paste the Registry Configuration

Copy the following content into Notepad:

```
Windows Registry Editor Version 5.00
 
[HKEY_CURRENT_USER\Software\Microsoft\Office\16.0\Outlook\PST]
"WarnLargeFileSize"=dword:f3cf3cf2
"MaxLargeFileSize"=dword:ffffffff
```

This configuration targets Outlook data file settings under the current Windows user's registry profile.

### Step 3: Save the File With a .REG Extension

In Notepad:

1. Click **File &gt; Save As**.
2. Enter `OutlookPSTFix.reg` as the filename.
3. Change **Save as type** to **All Files (*.*)**.
4. Click **Save**.

Verify that the resulting filename is:

```
OutlookPSTFix.reg
```

Not:

```
OutlookPSTFix.reg.txt
```

Windows uses the `.reg` extension to recognize the file as a registry configuration.

### Step 4: Apply the Registry Configuration

This is an important step, especially when troubleshooting another user's computer.

**Make sure you're signed in using the affected user's Windows account.**

1. Locate `OutlookPSTFix.reg`.
2. Double-click the file.
3. Accept the Registry Editor confirmation prompt.
4. Wait for Windows to confirm that the registry entries were successfully added.

**Do not use "Run as administrator" with a separate administrator account.**

The registry configuration uses:

```
HKEY_CURRENT_USER
```

This registry hive contains settings associated with the Windows account under which the registry import runs.

If you execute the file using another administrator account, the changes may be written to that administrator's registry profile rather than the affected user's profile.

For this workaround, standard user execution is sufficient.

### Step 5: Restart Microsoft Outlook

After successfully importing the registry configuration:

1. Close Microsoft Outlook completely.
2. Reopen Outlook.
3. Check whether Outlook can write additional data to the affected data file.
4. If Send/Receive previously failed, test it again.

If the issue was caused by the configured Outlook data file size limit, Outlook may now be able to grow the file beyond its previous limit.

If the error persists, verify whether the problem involves the local data file, a server-side mailbox quota, or another Outlook issue.

---

## Understanding the Registry Configuration

Let's examine what the registry file actually changes.

### Registry Location

```
HKEY_CURRENT_USER\Software\Microsoft\Office\16.0\Outlook\PST
```

| Component | Description |
| --------------------------- | --------------------------------------------------------- |
| `HKEY_CURRENT_USER` | Applies the configuration to the current Windows user. |
| `Software\Microsoft\Office` | Contains Microsoft Office application settings. |
| `16.0` | Registry version used by modern classic Outlook releases. |
| `Outlook\PST` | Contains Outlook data file size settings. |

### MaxLargeFileSize

```
"MaxLargeFileSize"=dword:ffffffff
```

This value specifies the maximum permitted size of a Unicode-format Outlook data file.

The hexadecimal value `FFFFFFFF` represents 4,294,967,295 MB, approximately 4 TiB.

### WarnLargeFileSize

```
"WarnLargeFileSize"=dword:f3cf3cf2
```

This value defines the threshold at which Outlook stops allowing additional data to be written to the file.

It is configured slightly below the maximum file size.

**Important:** Despite the word *Warn* in its name, this registry setting does not generate an advance warning notification.

Together, these settings substantially increase the configured Outlook data file size limits.

However, increasing the limit does not guarantee that Outlook will perform reliably with extremely large data files.

---

## Why Use Notepad Instead of Registry Editor?

You could manually configure these values using Windows Registry Editor.

However, using Notepad to create a `.reg` file has several practical advantages:

- **Faster execution:** No need to manually navigate through registry keys.
- **Reduced typing errors:** The registry path and values can be copied directly.
- **Repeatability:** The same configuration can be reused when troubleshooting similar issues.
- **Simplicity:** The process requires only Notepad and Windows' built-in registry import functionality.

The registry is still being modified, but the user doesn't need to manually create or edit individual registry entries.

This is particularly useful for IT support personnel who regularly troubleshoot Windows applications.

---

## Important Limitations and Considerations

### 1. This Does Not Increase Exchange Mailbox Quotas

If an Exchange Online mailbox has reached its server-side storage quota, changing the local Outlook data file settings will not resolve that restriction.

The mailbox quota must be addressed separately.

### 2. PST and OST Files Are Different

PST files generally store local Outlook data, while OST files maintain offline copies of mailbox information.

The registry values discussed here can affect the size limits of both Unicode PST and OST files in supported classic Outlook versions.

However, increasing the local data file limit does not increase the actual storage available on an Exchange server.

### 3. Extremely Large Outlook Data Files Are Not Recommended

The values in this workaround permit significantly larger Outlook data files than the typical 50 GB default limit.

However, very large data files can introduce problems such as:

- Slower Outlook performance.
- Longer backup and recovery times.
- Increased risk of data corruption or file-access problems.
- Greater disk space consumption.

Increasing the configured limit should not replace proper mailbox management and archiving practices.

### 4. Back Up Existing Registry Settings

Before applying registry changes, consider exporting the existing Outlook PST registry key.

This allows you to restore the previous configuration if necessary.

Also consider backing up the affected PST file before modifying its size limits.

### 5. Applies to Classic Outlook

The `16.0` registry path is used by classic Outlook versions such as Outlook 2016, Outlook 2019, Outlook 2021, and classic Outlook for Microsoft 365.

The new Outlook for Windows uses a different architecture and does not support this workaround in the same way.

---

## Troubleshooting Notes

This workaround comes from my previous experience supporting Microsoft Outlook users.

I used this registry configuration successfully when encountering Outlook data file size limitations, with my last recollection of applying the fix being around **2024**.

The issue has become less common in my recent support experience, but I decided to document the solution for future reference.

The important detail I remember from applying this fix was ensuring that the registry file was executed under the **affected user's Windows account**, rather than using a separate administrator account.

After importing the configuration, closing and reopening Outlook allowed the updated settings to take effect.

This is a historical troubleshooting note rather than a newly reproduced test on the latest Outlook release.

---

## Final Thoughts

If Outlook is unable to write additional data because a local PST or OST file has reached its configured maximum size, increasing the limit through a `.reg` file can be a straightforward workaround.

You don't need to manually navigate through Registry Editor.

Simply create the registry file using Notepad, import it under the correct Windows user account, and restart Outlook.

**Just remember:** This workaround addresses local Outlook data file size restrictions, not server-side mailbox storage quotas.

---

## References

- [Microsoft Learn: Configure the size limit for both .pst and .ost files in Outlook](https://learn.microsoft.com/en-us/microsoft-365-apps/outlook/data-files/configure-size-limit-outlook-data-files)
- [Microsoft Q&amp;A: OST Reached Maximum Size 50 GB](https://learn.microsoft.com/en-sg/answers/questions/4706558/ost-reached-maximum-size-50gb)