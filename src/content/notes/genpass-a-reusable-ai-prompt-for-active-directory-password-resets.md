---
title: "GENPASS: A Reusable AI Prompt for Active Directory Password Resets"
description: >-
  A simple AI prompt that generates an 18-character password and prepares an
  Active Directory password-reset command. Learn how to use GENPASS with your
  preferred AI chatbot.
pubDate: 2026-12-18
categories:
  - Automation
  - Tutorials
tags:
  - AI
  - Prompt Engineering
  - Active Directory
draft: false
---
Sometimes, the smallest shortcuts are the ones you end up using the most.

If you work in IT support, you've probably handled your fair share of password-reset tickets.

A user forgets their password, their account expires, or they simply need their password reset.

Nothing particularly complicated.

But when you're handling multiple tickets, even repetitive tasks like generating a password and preparing a PowerShell command can become a little tedious.

I already had a PowerShell workflow for resetting Active Directory passwords.

Then I wondered:

**What if I could type a single word into an AI chatbot and have it prepare the command for me?**

That's how I started using **GENPASS**.

It's not an application, PowerShell module, or special feature built into Microsoft Copilot.

It's simply a reusable AI prompt.

And the nice part is that it isn't tied to a particular chatbot.

## What Is GENPASS?

GENPASS is a custom trigger word that tells an AI chatbot to generate a password and insert it into a predefined PowerShell command.

Instead of repeatedly asking:

> Generate an 18-character password with uppercase letters, lowercase letters, numbers, and special characters, excluding the dollar sign. Then insert it into a PowerShell command for resetting an Active Directory password.

I can simply type:

```
GENPASS
```

The chatbot follows the instructions I've previously configured.

For my workflow, I want it to:

1. Generate an 18-character password.
2. Include uppercase and lowercase letters.
3. Include numbers and special characters.
4. Exclude the `$` character.
5. Insert the password into a PowerShell password-reset command.
6. Prompt me to enter the Active Directory username manually.

That's it.

A small shortcut for a repetitive task.

## The GENPASS Prompt

Here's a reusable version you can copy into your preferred AI chatbot.

```
Whenever I type GENPASS, follow these instructions:
 
1. Generate a random password containing exactly 18 characters.
 
2. The password must contain:
   - Uppercase letters (A-Z)
   - Lowercase letters (a-z)
   - Numbers (0-9)
   - Special characters
 
3. Exclude the dollar sign ($) from the generated password.
 
4. Insert the generated password into the following
   PowerShell command:
 
   $username = Read-Host "Enter AD username"
 
   Set-ADAccountPassword -Identity $username -NewPassword
   (ConvertTo-SecureString 'GENERATED_PASSWORD' -AsPlainText -Force) -Reset
 
5. Replace GENERATED_PASSWORD with the actual password.
 
6. Return the complete PowerShell command, ready to copy.
 
7. Do not execute the command.
 
8. Generate a new password every time I type GENPASS.
```

The instruction can be adapted to your own requirements.

For example, you might prefer a different password length or want to require users to change their password at the next sign-in.

**Note:** This prompt is a convenience tool, not a cryptographically verified password generator. For production use, a password generated using a cryptographically secure random-number generator is preferable.

## How to Configure It

The setup depends on the AI chatbot you're using.

Some chatbots support persistent custom instructions, while others require you to provide the prompt at the beginning of a conversation.

### Option 1: Chatbots with Custom Instructions

If your chatbot supports custom instructions, add the GENPASS prompt to those instructions.

Save the configuration.

Then start a conversation and type:

```
GENPASS
```

The chatbot should follow the configured workflow.

Depending on the platform, you may need to start a new conversation before updated instructions take effect.

### Option 2: Chatbots Without Custom Instructions

You can still use GENPASS.

Simply paste the complete prompt into a conversation first.

Once the chatbot acknowledges the instructions, type:

```
GENPASS
```

The chatbot can then follow the workflow within that conversation.

However, you may need to provide the instructions again when starting a new chat.

### Option 3: Custom AI Assistants

If you use a chatbot that supports custom assistants or projects with persistent instructions, you can configure GENPASS as part of that assistant's behavior.

This can be useful if you want a dedicated assistant for repetitive IT administration tasks.

The important thing to understand is that **GENPASS isn't a built-in AI command**.

It's a trigger word defined by your own instructions.

---

## What the Output Looks Like

When I type:

```
GENPASS
```

The chatbot generates a password and prepares the corresponding PowerShell command.

For example, using this illustrative password:

```
T7m!Q2v#L9p@R4x&K6
```

The output would look like this:

```
$username = Read-Host "Enter AD username"; Set-ADAccountPassword -Identity $username -NewPassword (ConvertTo-SecureString 'T7m!Q2v#L9p@R4x&K6' -AsPlainText -Force) -Reset
```

When executed, PowerShell prompts:

```
Enter AD username:
```

You enter the account's identity, and the command attempts to reset its password.

The example password is for demonstration only. Don't use passwords published in an article for real accounts.

![image.png](/uploads/image-18.png)

*Figure 1. Using GENPASS to generate a password and prepare an Active Directory password-reset command.*

---

## Understanding the PowerShell Command

Let's break down the important parts.

### Prompting for the Username

```
$username = Read-Host "Enter AD username"
```

This asks the administrator to enter the Active Directory account identity.

I prefer this approach because the username isn't hardcoded into the prompt.

### Converting the Password

```
ConvertTo-SecureString 'GENERATED_PASSWORD' -AsPlainText -Force
```

`Set-ADAccountPassword` expects the new password as a `SecureString`.

The command converts the supplied plaintext password into that format.

However, **this does not mean the password was never exposed as plaintext**.

It was already present in the chatbot response and PowerShell command.

### Resetting the Password

```
Set-ADAccountPassword -Identity $username -NewPassword (...) -Reset
```

This performs an administrative password reset for the specified account.

The operation requires appropriate Active Directory permissions.

It also requires the ActiveDirectory PowerShell module, typically available through RSAT.

---

## A Few Things Worth Remembering

GENPASS is convenient, but there are some important limitations.

**1. AI-generated passwords aren't guaranteed to be cryptographically secure.**

A chatbot may produce a password that appears random without using a cryptographically secure random-number generator.

For production environments, use an approved secure password-generation method.

**2. The generated password appears in the conversation.**

Depending on the chatbot and organizational configuration, conversations may be stored or retained.

Avoid using an unapproved chatbot for sensitive administrative workflows.

**3. The password appears in the PowerShell command.**

Embedding plaintext passwords directly in commands can expose them through command history, logging, or other monitoring mechanisms.

For a more secure workflow, use an approved password generator and enter the password through a secure input mechanism rather than placing it directly in command text.

**4. Active Directory permissions still apply.**

GENPASS doesn't bypass authentication or authorization.

The account executing the PowerShell command must have permission to reset the target user's password.

**5. Always verify the generated output.**

AI chatbots can make mistakes.

Before running the command, verify the password length, character requirements, syntax, and target account.

---

## Why I Still Find It Useful

GENPASS isn't a complicated automation project.

It doesn't require a repository, installer, or custom application.

It's simply a prompt that saves me from repeatedly typing the same instructions.

And that's what I like about it.

Not every repetitive IT task needs a full application.

Sometimes, a reusable prompt is enough to make a familiar workflow more convenient.

Of course, for actual production password generation and handling, I still recommend using approved tools that provide cryptographically secure randomness and appropriate secret handling.

But as an example of using AI to prepare repetitive administrative commands, GENPASS is a simple idea that other IT administrators can easily adapt.

And if your chatbot supports custom instructions, you can make it available whenever you need it.

**One word. One prepared command. Just remember to review it before running it.**

Haha.