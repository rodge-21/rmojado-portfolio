---
title: Testing SMTP with PowerShell, .NET 10, and MailKit
description: >-
  How I built a small .NET console application to test SMTP connectivity,
  STARTTLS, authentication, and email delivery using MailKit.
pubDate: 2026-12-15
category: PowerShell
categories:
  - Tutorials
  - Troubleshooting
tags:
  - PowerShell
  - Email
  - .NET
  - Tutorial
draft: false
---
While configuring outbound email for my personal domain, I wanted to make sure my SMTP provider was actually working before connecting it to an email client.

I was using Brevo as my SMTP relay.

I had already configured my sending domain and generated my SMTP credentials.

Everything looked ready.

But I wanted to verify a few things myself:

- Could my computer reach the SMTP server?
- Did the server support STARTTLS?
- Were my SMTP credentials accepted?
- Could I submit an email successfully?
- Would that message actually reach the recipient?

Since I was already familiar with PowerShell, I figured I'd start there.

How difficult could sending one email be?

Well... Haha.

## 1. My Test Environment

Here's what I used during this experiment.

| Component | Configuration |
| ---------------- | ---------------------- |
| Operating system | Windows 11 |
| PowerShell | Windows PowerShell 5.1 |
| .NET SDK | .NET 10 |
| SMTP provider | Brevo |
| SMTP server | `smtp-relay.brevo.com` |
| Port | 587 |
| Encryption | STARTTLS |
| SMTP library | MailKit 5.1.0 |

You don't need to use Brevo to understand the testing process. Other SMTP providers may use different connection settings.

However, **Brevo is the provider I actually tested**.

## 2. Testing SMTP Connectivity with PowerShell

Before attempting authentication, I wanted to confirm that my computer could reach the SMTP server.

I opened PowerShell and ran:

```
Test-NetConnection smtp-relay.brevo.com -Port 587
```

The result included:

```
ComputerName     : smtp-relay.brevo.com
RemotePort       : 587
TcpTestSucceeded : True
```

Good!

That confirmed my computer could establish a TCP connection to Brevo on port 587.

But there's an important distinction.

**A successful TCP connection doesn't mean SMTP authentication works.**

It only confirms that the server and port are reachable.

### Screenshot 1: PowerShell connectivity test

![image.png](/uploads/image-3.png)

*Figure 1. Testing TCP connectivity to Brevo's SMTP relay on port 587.*

## 3. Checking SMTP Server Capabilities

Next, I wanted to see which SMTP features Brevo supported.

SMTP servers advertise their capabilities when a client sends an `EHLO` command.

I used PowerShell to connect to the server and inspect its response.

```
$Client = [System.Net.Sockets.TcpClient]::new("smtp-relay.brevo.com", 587)
 
try {
    $Stream = $Client.GetStream()
    $Stream.ReadTimeout = 10000
 
    $Reader = [System.IO.StreamReader]::new($Stream)
    $Writer = [System.IO.StreamWriter]::new($Stream)
 
    $Writer.NewLine = "`r`n"
    $Writer.AutoFlush = $true
 
    Write-Output $Reader.ReadLine()
 
    $Writer.WriteLine("EHLO localhost")
 
    do {
        $Line = $Reader.ReadLine()
        Write-Output $Line
    } while ($Line -match '^250-')
}
finally {
    $Client.Close()
}
```

Brevo responded with:

```
220 smtp-relay.brevo.com ESMTP Service Ready
250-Hello localhost
250-PIPELINING
250-8BITMIME
250-ENHANCEDSTATUSCODES
250-CHUNKING
250-STARTTLS
250-AUTH CRAM-MD5 PLAIN LOGIN
250 SIZE 20971520
```

Two lines were particularly important:

```
250-STARTTLS
250-AUTH CRAM-MD5 PLAIN LOGIN
```

The server advertised STARTTLS and several authentication mechanisms.

That was encouraging.

However, these capabilities alone didn't prove that authentication would succeed.

![image.png](/uploads/image-4.png)

*Figure 2. Brevo advertising STARTTLS and supported SMTP authentication mechanisms.*

## 4. My First Attempt with Send-MailMessage

Naturally, I tried PowerShell's `Send-MailMessage` command.

I supplied the SMTP server, port, sender, recipient, and credentials.

Unfortunately, the server returned:

```
5.7.0 Please authenticate first
```

The connection was established, but Brevo hadn't accepted an authenticated SMTP session.

Since `Send-MailMessage` uses an older SMTP implementation, I decided to try a modern .NET library instead.

That's when I started experimenting with MailKit.

## 5. Creating a .NET 10 SMTP Test Application

I already had the .NET 10 SDK installed.

Rather than building a full application, I created a small console project specifically for SMTP testing.

### Step 1: Create the project directory

Open PowerShell:

```
New-Item -ItemType Directory -Path "C:\Projects\BrevoSMTPTest" -Force | Out-Null
 
```

Navigate to the directory:

```
Set-Location "C:\Projects\BrevoSMTPTest"
```

### Step 2: Create the console application

```
dotnet new console --framework net10.0
```

This generates a basic C# console application.

### Step 3: Install MailKit

```
dotnet add package MailKit
```

Verify the installation:

```
dotnet list package
```

During my experiment, the installed version was:

```
MailKit 5.1.0
```

MailKit provides SMTP client functionality, including TLS negotiation and authentication.

## 6. Writing the SMTP Test Program

The application needed to perform five operations:

1. Accept SMTP connection settings.
2. Prompt for credentials.
3. Establish an encrypted connection.
4. Authenticate with the server.
5. Send a test message.

For this article, I've made the connection settings configurable instead of hardcoding my own Brevo account details.

That makes the example easier to adapt.

### Open Program.cs

```
notepad .\Program.cs
```

Replace its contents with:

```
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using System;
 
Console.Write("SMTP server: ");
string host = Console.ReadLine()?.Trim() ?? "";
 
Console.Write("SMTP port [587]: ");
string portInput = Console.ReadLine()?.Trim() ?? "";
 
int port = string.IsNullOrEmpty(portInput)
    ? 587
    : int.TryParse(portInput, out int parsedPort)
        ? parsedPort
        : 0;
 
Console.Write("SMTP username: ");
string username = Console.ReadLine()?.Trim() ?? "";
 
Console.Write("Sender email: ");
string sender = Console.ReadLine()?.Trim() ?? "";
 
Console.Write("Recipient email: ");
string recipient = Console.ReadLine()?.Trim() ?? "";
 
if (string.IsNullOrWhiteSpace(host) ||
    string.IsNullOrWhiteSpace(username) ||
    string.IsNullOrWhiteSpace(sender) ||
    string.IsNullOrWhiteSpace(recipient) ||
    port < 1 || port > 65535)
{
    Console.WriteLine("Invalid SMTP configuration.");
    return;
}
 
Console.Write("SMTP password/key: ");
 
string password = "";
 
while (true)
{
    var key = Console.ReadKey(intercept: true);
 
    if (key.Key == ConsoleKey.Enter)
        break;
 
    if (key.Key == ConsoleKey.Backspace)
    {
        if (password.Length > 0)
            password = password[..^1];
 
        continue;
    }
 
    if (!char.IsControl(key.KeyChar))
        password += key.KeyChar;
}
 
Console.WriteLine();
 
password = password.Trim();
 
if (string.IsNullOrWhiteSpace(password))
{
    Console.WriteLine("SMTP password cannot be empty.");
    return;
}
 
var message = new MimeMessage();
 
try
{
    message.From.Add(
        new MailboxAddress("SMTP Test", sender)
    );
 
    message.To.Add(
        MailboxAddress.Parse(recipient)
    );
}
catch (FormatException)
{
    Console.WriteLine("Invalid sender or recipient email.");
    return;
}
 
message.Subject = "SMTP Connectivity Test";
 
message.Body = new TextPart("plain")
{
    Text = "This is a test email sent using .NET 10 and MailKit."
};
 
try
{
    using var client = new SmtpClient();
 
    Console.WriteLine("[1/4] Connecting...");
 
    await client.ConnectAsync(
        host,
        port,
        SecureSocketOptions.StartTls
    );
 
    Console.WriteLine(
        $"[2/4] TLS established: {client.IsSecure}"
    );
 
    Console.WriteLine("[3/4] Authenticating...");
 
    await client.AuthenticateAsync(
        username,
        password
    );
 
    Console.WriteLine(
        $"Authenticated: {client.IsAuthenticated}"
    );
 
    Console.WriteLine("[4/4] Sending...");
 
    var result = await client.SendAsync(
        new SmtpSendRequest(message)
    );
 
    Console.WriteLine(
        $"SMTP result: {result.StatusCode} {result.ResponseText}"
    );
 
    await client.DisconnectAsync(true);
 
    Console.WriteLine("SMTP submission completed.");
}
catch (Exception ex)
{
    Console.WriteLine($"SMTP test failed: {ex.Message}");
}
finally
{
    password = string.Empty;
}
```

### A note about this example

This sample uses **STARTTLS on port 587**.

If your provider uses implicit TLS on port 465, the connection configuration needs to be adjusted to use `SecureSocketOptions.SslOnConnect`.

The SMTP password is entered interactively rather than being hardcoded.

It is still temporarily held in process memory, so this is a diagnostic example rather than a production credential-management implementation.

**Validation note:** This generalized version is adapted from our working Brevo/MailKit 5.1.0 test. It should be compiled and tested before being described as independently verified.

## 7. Building and Running the Application

After saving `Program.cs`, build the project:

```
dotnet build --configuration Release
```

If compilation succeeds, run:

```
dotnet run --configuration Release --no-build
```

For Brevo, the connection settings are:

```
SMTP server: smtp-relay.brevo.com
SMTP port: 587
SMTP username: <your Brevo SMTP login>
Sender email: <your verified sender>
Recipient email: <your test recipient>
SMTP password/key: <your Brevo SMTP key>
```

The password won't appear while typing.

Not even asterisks.

That's intentional.

## 8. Troubleshooting the Errors I Encountered

This is where my simple SMTP test became a troubleshooting exercise. Haha.

### Error 1: Authentication failed

```
535 5.7.8 Authentication failed
```

This indicates that the SMTP server rejected the authentication attempt.

For Brevo, I checked:

- Whether I was using the correct SMTP login.
- Whether I entered the SMTP key instead of the account password.
- Whether the key contained unwanted whitespace.
- Whether the key was still valid.

An important distinction is that **SMTP keys and API keys are not interchangeable**.

### Error 2: Unauthorized IP address

After resolving the credential issue, I encountered:

```
525 5.7.1 Unauthorized IP address
```

Brevo supports IP-based restrictions for SMTP access.

At first, I checked my public IP through a browser.

However, my computer also used Netskope, which complicated the troubleshooting.

Browser traffic and SMTP traffic weren't necessarily following the same outbound network path.

That meant the IP shown by a website wasn't guaranteed to match the IP Brevo observed.

After reviewing the authorization settings and allowing the appropriate SMTP connection, authentication succeeded.

### Error 3: MailKit compilation error

During development, I also encountered:

```
CS1503: cannot convert from
'MimeKit.MimeMessage' to 'MailKit.ISendRequest'
```

I had initially used an older MailKit example.

MailKit 5 introduced a send-request API.

The corrected implementation used:

```
var result = await client.SendAsync(
    new SmtpSendRequest(message)
);
```

This was another reminder that code examples can become outdated when libraries change.

## 9. The Successful SMTP Test

Eventually, I ran the test again.

This time, the application reported:

```
[1/4] Connecting to Brevo...
[2/4] TLS established: True
[3/4] Authenticating...
Authenticated: True
[4/4] Sending email...
SMTP response: MailKit.Net.Smtp.SmtpSendResult
Email accepted by SMTP server.
```

Finally!

The server accepted the message.

But I didn't stop there.

I checked the recipient's Gmail inbox and confirmed that the test message arrived.

![image.png](/uploads/image-5.png)

*Figure 3. Successful STARTTLS negotiation, SMTP authentication, and message submission using MailKit.*

*Figure 4. The test email successfully delivered to the recipient's Gmail inbox.*

![image.png](/uploads/image-6.png)

## 10. Understanding the Results

Here's what each test actually proves.

| Test | What it confirms |
| ------------------------- | ---------------------------------------- |
| `Test-NetConnection` | TCP port is reachable |
| SMTP EHLO | Server advertises supported capabilities |
| STARTTLS established | TLS negotiation succeeded |
| Authentication successful | SMTP credentials were accepted |
| Message accepted | SMTP server accepted the submission |
| Message received | Recipient confirmed delivery |

The last distinction matters.

**SMTP submission and final email delivery are not the same thing.**

A server can accept a message but later fail to deliver it.

That's why I verified the actual recipient inbox.

## What I Learned

I originally thought testing SMTP would be as simple as running a PowerShell command.

And sometimes, it probably is.

But this experiment reminded me that several things need to work together:

- Network connectivity
- TLS negotiation
- Authentication
- Sender authorization
- Message submission
- Final delivery

Testing each stage separately made troubleshooting much easier.

It also gave me a reason to experiment with .NET 10 and MailKit.

I didn't start this experiment because I wanted to develop an SMTP application.

I just wanted to know whether my SMTP server worked.

And somehow, that turned into creating a small console application, troubleshooting authentication errors, and learning about MailKit's API changes.

**Not bad for something that started with me wanting to send one email. Haha.**

## Related Home Lab Experiment

I originally performed this SMTP test while configuring email for my personal domain.

For the complete setup, including Cloudflare Email Routing, Brevo SMTP, and Gmail integration, see:

[How I Set Up Free Custom Domain Email with Cloudflare, Brevo, and Gmail](https://rmojado.cc/homelab/how-i-set-up-free-custom-domain-email-with-cloudflare-brevo-and-gmail/)