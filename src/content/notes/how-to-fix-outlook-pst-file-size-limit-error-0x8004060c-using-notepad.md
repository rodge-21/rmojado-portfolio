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
draft: false
---
## Quick Fix: Increase the Outlook PST File Size Limit

If Microsoft Outlook has stopped accepting additional data because its PST file reached the configured size limit, you can increase that limit by creating a simple registry file using **Windows Notepad**.

**Here's the fix:**

1. Open **Notepad**.
2. Copy and paste the registry configuration below.
3. Save the file as `OutlookPSTFix.reg`, selecting **All Files** as the file type.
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

**Important:** This workaround increases the local Outlook PST file size limit. It does not increase mailbox quotas enforced by Microsoft Exchange, Exchange Online, or other email providers.

The values above allow an extremely large PST file, potentially approaching 4 TiB. Consider the performance and data-integrity risks before applying them.

---

## The Problem: Outlook PST File Reached Its Maximum Size

![](/uploads/5360de2d-f732-435a-bdb1-8c6dfbb1ac3d.png)

Microsoft Outlook stores email messages, calendar entries, contacts, and other information in Outlook data files.

Depending on the account configuration, Outlook may use:

- **PST (Personal Storage Table):** Commonly used for POP accounts, archives, and locally stored Outlook data.
- **OST (Offline Storage Table):** Commonly used for cached Exchange and Microsoft 365 mailboxes.

When a PST file reaches its configured maximum size, Outlook may prevent additional information from being written to it.

Users may encounter errors indicating that the Outlook data file has reached its maximum permitted size.

This can interfere with normal Outlook operations, including receiving new messages or moving emails into the affected PST file.

**Note:** A mailbox-full warning does not automatically mean that the PST file has reached its limit. Server-side mailbox quotas can produce similar symptoms.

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

This configuration targets the Outlook PST settings under the current Windows user's registry profile.

### Step 3: Save the File With a .REG Extension

In Notepad:

1. Click **File &gt; Save As**.
2. Enter `OutlookPSTFix.reg` as the filename.
3. Change **Save as type** to **All Files (*.*)**.
4. Click **Save**.

Verify that the resulting filename is:

`OutlookPSTFix.reg`

Not:

`OutlookPSTFix.reg.txt`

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
3. Check whether Outlook can write additional data to the affected PST file.

If the issue was caused by the configured PST file size limit, Outlook should now be able to grow the file beyond its previous limit.

If the error persists, verify whether the problem involves a PST file, an OST file, or a server-side mailbox quota.

---

## Understanding the Registry Configuration

Let's examine what the registry file actually changes.

### Registry Location

```
HKEY_CURRENT_USER\Software\Microsoft\Office\16.0\Outlook\PST
```

The registry path contains several components:

| Component | Description |
| --------------------------- | ----------------------------------------------------------------- |
| `HKEY_CURRENT_USER` | Applies the configuration to the current Windows user. |
| `Software\Microsoft\Office` | Contains Microsoft Office application settings. |
| `16.0` | Registry version used by several modern classic Outlook releases. |
| `Outlook\PST` | Contains settings controlling Outlook data file behavior. |

### MaxLargeFileSize

```
"MaxLargeFileSize"=dword:ffffffff
```

This value specifies the maximum permitted size of a Unicode Outlook data file.

The hexadecimal value `FFFFFFFF` represents approximately **4 TiB** when interpreted in megabytes.

### WarnLargeFileSize

```
"WarnLargeFileSize"=dword:f3cf3cf2
```

This value defines the threshold at which Outlook stops allowing additional data to be written to the file.

It is configured slightly below the maximum file size.

Together, these settings raise the configured PST file size limits substantially.

However, increasing the limit does not guarantee that Outlook will perform reliably with extremely large data files.

---

## Important Limitations and Considerations

### 1. This Does Not Increase Exchange Mailbox Quotas

If an Exchange Online mailbox has reached its server-side storage quota, changing the local PST registry settings will not resolve that restriction.

The mailbox quota must be addressed separately.

### 2. PST and OST Files Are Different

PST files generally store local Outlook data, while OST files maintain offline copies of mailbox information.

This registry configuration targets PST-related settings. Outlook's OST size controls are separate.

### 3. Extremely Large PST Files Are Not Recommended

The values in this workaround permit significantly larger PST files than Outlook's typical default limit.

However, very large PST files can introduce problems such as:

- Slower Outlook performance.
- Longer backup and recovery times.
- Increased risk of data corruption or file-access problems.
- Greater disk space consumption.

**Increasing the configured limit should not replace proper mailbox management and archiving practices.**

### 4. Back Up Existing Registry Settings

Before applying registry changes, consider exporting the existing Outlook PST registry key.

This allows you to restore the previous configuration if necessary.

### 5. Applies to Classic Outlook

The `16.0` registry path is used by classic Outlook versions such as Outlook 2016, Outlook 2019, Outlook 2021, and classic Outlook for Microsoft 365.

The new Outlook for Windows uses a different architecture and does not use PST files in the same way.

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

If Outlook is unable to write additional data because a local PST file has reached its configured maximum size, increasing the limit through a `.reg` file can be a straightforward workaround.

You don't need to manually navigate through Registry Editor.

Simply create the registry file using Notepad, import it under the correct Windows user account, and restart Outlook.

**Just remember:** This workaround addresses local Outlook data file size restrictions, not server-side mailbox storage quotas.