---
title: ADUserPasswordReset
description: >-
  A PowerShell module for resetting Active Directory user passwords using secure
  input or randomly generated passwords.
version: 1.0.0
status: Released
categories:
  - Automation
  - Security
  - Infrastructure
risk: High
requirements:
  - Windows PowerShell 5.1
  - ActiveDirectory PowerShell module (RSAT)
  - Connectivity to an Active Directory domain controller
  - Delegated permissions to reset the target account password
downloadUrl: https://github.com/rodge-21/powershell-it-toolkit/releases/download/aduserpasswordreset-v1.0.0/ADUserPasswordReset-v1.0.0.zip
sourceUrl: https://github.com/rodge-21/powershell-it-toolkit/tree/main/ActiveDirectory/ADUserPasswordReset
---
## Overview

ADUserPasswordReset provides the `Reset-ADUserPassword` command for authorized Active Directory password resets. You can enter a password securely, supply a `SecureString`, or generate a random temporary password. The module also supports targeting a domain controller, alternative credentials, confirmation, and optionally requiring a password change at next logon.

## When to use it

Use this module when an authorized administrator needs to:

- Reset a forgotten Active Directory password after verifying the requester's identity.
- Issue a temporary password for an existing AD user.
- Reset a password as part of an approved troubleshooting or security procedure.
- Use a repeatable command instead of typing `Set-ADAccountPassword` manually.

This tool does **not** recover existing passwords, unlock accounts, or reset Microsoft Entra ID cloud-only accounts.

## Requirements

- Windows PowerShell 5.1 and the ActiveDirectory module (RSAT).
- Network access to an appropriate AD domain controller.
- Delegated permission to reset the target user's password.
- Approval and identity-verification steps required by your organization.

Check the AD module:

```powershell
Get-Module -ListAvailable ActiveDirectory
```

## Installation

Download the published ZIP package, extract it, and import the module from the extracted folder:

```powershell
Import-Module .\ADUserPasswordReset.psd1
Get-Command Reset-ADUserPassword
```

Use the actual extraction path if your shell is in another directory. Only download packages from a release you trust and inspect the source before execution.

## How to use it

### Prompt securely for a new password

```powershell
Reset-ADUserPassword -Identity "jsmith"
```

### Generate a temporary password

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random
```

The generator defaults to 18 characters. After a successful reset, the generated password is displayed to the administrator for approved secure handoff.

### Choose the generated password length

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14
```

Supported generated lengths are 12 through 128 characters. The generator includes uppercase, lowercase, digits, and special characters, excluding `$`. The target domain's password policy still determines whether a password is accepted.

### Require a change at next logon

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -ChangeAtLogon
```

The password reset and change-at-logon setting are separate AD operations. A password reset can succeed even if setting the change-at-logon flag fails; check both reported outcomes.

### Supply a password securely

```powershell
$Password = Read-Host "Enter new password" -AsSecureString
Reset-ADUserPassword -Identity "jsmith" -NewPassword $Password
```

### Select a domain controller

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Server "dc01.example.com"
```

### Use delegated credentials

```powershell
$Credential = Get-Credential
Reset-ADUserPassword -Identity "jsmith" -Random -Credential $Credential
```

### Preview the operation

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -ChangeAtLogon -WhatIf
```

`-WhatIf` previews the requested operation without resetting the password or generating a temporary password.

## Parameters

| Parameter | Type | Purpose |
|---|---|---|
| `-Identity` | String | Target AD user; required. |
| `-NewPassword` | SecureString | Supply a password; mutually exclusive with `-Random`. |
| `-Random` | Switch | Generate a temporary password. |
| `-Len` | Integer | Length of generated password (12–128, default 18); use with `-Random`. |
| `-ChangeAtLogon` | Switch | Attempt to require a password change at next logon. |
| `-Server` | String | Optional domain controller. |
| `-Credential` | PSCredential | Optional delegated credentials. |
| `-WhatIf` | Common parameter | Preview without changing AD. |
| `-Confirm` | Common parameter | Control confirmation prompts. |

## Example output

For this command:

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -ChangeAtLogon
```

The console displays a result resembling the following **illustrative example**:

```text
Active Directory Password Reset
--------------------------------
Username : jsmith
Reset    : Success
Next Logon Change : Enabled

Temporary Password: [generated password shown here]
```

Check the reset and change-at-logon results separately. Never assume both operations succeeded merely because the password reset succeeded.

## Security considerations

- Confirm the user's identity and authorization before resetting any password.
- Use least-privilege delegated permissions; treat privileged accounts with additional care.
- Generated passwords appear in the console after a successful reset and may be captured by terminal recording, screenshots, or remote-support tools.
- Do not paste temporary passwords into tickets, logs, or unapproved chat channels.
- Hand off credentials only through an approved secure channel.
- Review and test the module in an authorized non-production environment before production use.

## Known limitations

- AD DS only; not for cloud-only Entra accounts.
- Does not unlock accounts or recover old passwords.
- Does not deliver the temporary password to the end user automatically.
- Generated passwords may not satisfy every domain's custom password policy.
- `-ChangeAtLogon` may fail on certain account configurations, including some accounts with password-never-expires settings.
- A successful password reset is not rolled back automatically if setting change-at-logon fails.
- Plaintext generated passwords temporarily exist in PowerShell process memory.

## Version history

### 1.0.0

Password reset command with secure input, random password generation, configurable length, optional change-at-logon, AD server and credential selection, confirmation, and `-WhatIf`.

## Disclaimer

For authorized administration only. Review the source and test it for your environment. Distributed as-is, without warranty, subject to the repository license.
