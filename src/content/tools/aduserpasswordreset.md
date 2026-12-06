---
title: "ADUserPasswordReset"
description: "A PowerShell module for resetting Active Directory user passwords using secure input or randomly generated passwords."
version: "1.0.0"
status: "Development"
category: "Active Directory"
risk: "High"
requirements:
  - "Windows PowerShell 5.1"
  - "ActiveDirectory PowerShell module (RSAT)"
  - "Active Directory domain connectivity"
  - "Appropriate password-reset permissions"
---

## Overview

ADUserPasswordReset is a PowerShell module designed to simplify Active Directory password resets.

It provides a reusable command that supports:

- Resetting passwords for existing AD user accounts.
- Securely prompting for a new password.
- Accepting a supplied SecureString password.
- Generating random passwords.
- Configuring generated password length.
- Requiring password changes at next logon.
- Selecting a specific domain controller.
- Using alternative administrative credentials.
- Previewing operations with `-WhatIf`.

**Status:** Version 1.0.0 is currently under development and has not been approved for production use.

## When to Use It

This module is intended for authorized IT administrators performing Active Directory password resets.

Common scenarios include:

- A user has forgotten their password.
- An account requires a temporary password.
- An administrator needs to reset a password during troubleshooting.
- A password reset is required after an authorized security incident.
- An administrator wants to automate repetitive password-reset commands.

Always verify the user's identity and follow your organization's password-reset procedures before proceeding.

## Requirements

Before using the module, ensure you have:

1. A compatible Windows PowerShell environment.
2. The ActiveDirectory PowerShell module installed.
3. Connectivity to an Active Directory domain controller.
4. Appropriate delegated permissions to reset the target account's password.

To check whether the ActiveDirectory module is available:

```powershell
Get-Module -ListAvailable ActiveDirectory
```

This module targets traditional Active Directory Domain Services.

It does not reset passwords for Microsoft Entra ID cloud-only accounts.

## Installation

Download the module ZIP when a tested release becomes available.

Extract the package and navigate to its directory.

Import the module:

```powershell
Import-Module .\ADUserPasswordReset.psd1
```

Verify that the command is available:

```powershell
Get-Command Reset-ADUserPassword
```

**Note:** The downloadable release is not available yet.

## How to Use It

### 1. Reset a password interactively

```powershell
Reset-ADUserPassword -Identity "jsmith"
```

The module prompts the administrator to enter a new password securely.

### 2. Generate a random password

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random
```

Generates an 18-character random password by default.

After a successful reset, the generated password is displayed so the administrator can securely communicate it to the user.

### 3. Generate a password with a custom length

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14
```

Generates a 14-character password.

The intended supported length range is 12 to 128 characters.

Generated passwords contain:

- Uppercase letters
- Lowercase letters
- Numbers
- Special characters

The `$` character is excluded from the generator's character set.

Generated passwords must still satisfy the target domain's password policy.

### 4. Require a password change at next logon

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -ChangeAtLogon
```

Resets the password and attempts to require the user to change it at their next logon.

The password reset and the change-at-logon configuration are separate Active Directory operations.

If the reset succeeds but the second operation fails, the module reports partial success.

### 5. Supply a password manually

```powershell
$Password = Read-Host "Enter new password" -AsSecureString
Reset-ADUserPassword -Identity "jsmith" -NewPassword $Password
```

This method avoids displaying the supplied password in plaintext.

### 6. Specify a domain controller

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Server "dc01.example.com"
```

Use this when you need to target a specific domain controller.

### 7. Use alternative credentials

```powershell
$Credential = Get-Credential
Reset-ADUserPassword -Identity "jsmith" -Random -Credential $Credential
```

The supplied credentials must have permission to reset the target account's password.

### 8. Preview the operation

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -WhatIf
```

Previews the intended operation without resetting the password.

No random password is generated during the preview.

## Parameters

| Parameter | Type | Description |
|---|---|---|
| `-Identity` | String | AD account to reset. Required. |
| `-NewPassword` | SecureString | Administrator-supplied password. |
| `-Random` | Switch | Generate a random password. |
| `-Len` | Integer | Generated password length. Default: 18. |
| `-ChangeAtLogon` | Switch | Require a password change at next logon. |
| `-Server` | String | Target domain controller. |
| `-Credential` | PSCredential | Alternative AD credentials. |
| `-WhatIf` | Switch | Preview without making changes. |
| `-Confirm` | Switch | Control confirmation behavior. |

`-NewPassword` and `-Random` are mutually exclusive.

`-Len` is only applicable when using `-Random`.

## Example Output

Command:

```powershell
Reset-ADUserPassword -Identity "jsmith" -Random -Len 14 -ChangeAtLogon
```

Illustrative output:

```text
Active Directory Password Reset
--------------------------------
Username : jsmith
Reset    : Success
Next Logon Change : Enabled

Temporary Password: [generated password displayed here]
```

This is an example of the intended output, not evidence of a completed test.

## Security Considerations

Password resets are sensitive administrative operations.

Before using this module:

- Verify the identity of the person requesting the reset.
- Confirm that you are authorized to modify the account.
- Use the minimum permissions necessary.
- Avoid resetting privileged accounts without appropriate approval.
- Test the module in a non-production environment.
- Share temporary passwords only through approved secure channels.

### Generated Password Handling

When `-Random` is used:

- The generated password is displayed after a successful reset.
- The password is not included in the returned PowerShell result object.
- The module does not intentionally save passwords to log files.
- Console output may still be captured by terminal logging or session recording.
- Generated passwords temporarily exist as plaintext in process memory.

Administrators should protect the displayed password and avoid unnecessary exposure.

## Known Limitations

Version 1.0.0 is being developed with the following limitations:

- Designed for Active Directory Domain Services.
- Does not support Microsoft Entra ID cloud-only accounts.
- Does not recover existing passwords.
- Does not unlock accounts.
- Does not automatically deliver passwords to users.
- Does not integrate with password managers.
- Does not guarantee compatibility with every domain password policy.
- Does not automatically roll back a successful reset if the change-at-logon operation fails.

The `-ChangeAtLogon` option may be incompatible with certain account configurations.

## Version History

### v1.0.0 - In Development

Planned initial functionality:

- Parameter-based password resets.
- Secure password input.
- Random password generation.
- Configurable password length.
- Optional change at next logon.
- Domain controller selection.
- Alternative credentials.
- Confirmation and WhatIf support.

This version has not yet been released.

## Disclaimer

This module is provided for authorized administrative use.

Review and test the source code before using it in a production environment.

The software is provided as-is, without warranty.
