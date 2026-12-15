---
title: How I Set Up Free Custom Domain Email with Cloudflare, Brevo, and Gmail
description: >-
  How I configured incoming and outgoing email for my personal domain using
  Cloudflare Email Routing, Brevo SMTP, and Gmail at zero cost!
category: Email & Networking
status: Working
technologies:
  - Cloudflare
  - Brevo
  - gmail
tags:
  - email
  - SMTP
  - Home lab
  - Tutorial
featured: true
draft: true
---
## Why I Wanted My Own Email

After purchasing my personal domain, `rmojado.cc`, one of the things I wanted was my own email address.

Something like:

`rodge@rmojado.cc`

I already had a home lab where I experimented with virtualization, networking, and self-hosted applications, so naturally, I thought about hosting my own email server.

I had previously explored Mailu, a self-hosted mail server solution.

But there was one thing I wanted to avoid.

**Another monthly subscription. Haha.**

I wanted something I could use for free, or at least without adding another recurring expense.

And since I already had the infrastructure at home, I figured running an email server would be another interesting experiment.

Well, that was the plan.

Until I remembered my internet connection.

## The Problem with CGNAT

My internet provider is PLDT, and my residential connection operates behind Carrier-Grade NAT (CGNAT).

In simple terms, my home router doesn't have its own directly reachable public IPv4 address.

That makes hosting certain internet-facing services more complicated.

For a traditional email server, other mail servers generally connect to your server using SMTP on TCP port 25 to deliver incoming messages.

But because of CGNAT, I couldn't simply configure port forwarding on my router and expect external mail servers to reach my home network.

I was already using Cloudflare Tunnels and Tailscale for some of my self-hosted applications, but those weren't straightforward replacements for publicly accessible SMTP delivery.

So I put my Mailu plans aside.

At least for the meantime.

## Rethinking What I Actually Needed

Eventually, I started asking myself a different question.

**Do I really need an entire email server just to use an email address with my own domain?**

What I actually wanted was pretty simple:

1. Receive email addressed to `rodge@rmojado.cc`.
2. Read those messages in a familiar inbox.
3. Send and reply using the same custom email address.
4. Avoid another monthly hosting subscription.
5. Keep everything relatively easy to maintain.

Once I separated those requirements, I realized I didn't necessarily need a complete mail server.

I just needed something to handle incoming and outgoing email.

And those two functions didn't have to use the same service.

## The Solution I Ended Up Using

After exploring a few options, I settled on three services.

| Service | Purpose |
| ------------------------ | --------------------------------------- |
| Cloudflare Email Routing | Receives and forwards incoming messages |
| Brevo SMTP | Handles outgoing email delivery |
| Gmail | Provides the inbox and email interface |

### Incoming email

When someone sends an email to `rodge@rmojado.cc`, Cloudflare Email Routing receives the message and forwards it to my existing Gmail inbox.

### Outgoing email

When I compose an email in Gmail and select `rodge@rmojado.cc` as the sender, Gmail connects to Brevo's SMTP relay.

Brevo then handles outbound delivery.

The result?

**I can send and receive email using my personal domain without hosting an email server.**

And the best part is that I didn't need to expose any additional services from my home network.

## Part 1: Configuring Cloudflare Email Routing

Since my domain was already registered and managed through Cloudflare, I started there.

### Step 1: Enable Email Routing

In the Cloudflare dashboard:

1. Select your domain.
2. Open **Email Routing**.
3. Enable the service.
4. Review the DNS records Cloudflare needs to configure.

Cloudflare uses MX records to direct incoming email to its routing infrastructure.

**Important:** If your domain already uses another email provider, review the existing MX records before replacing anything.

### Step 2: Add a destination address

I added my existing Gmail address as the forwarding destination.

Cloudflare sent a verification email to that address.

After completing verification, Gmail became an available destination for my routing rules.

### Step 3: Create the email address

I created a routing rule with these settings:

**Custom address:** `rodge@rmojado.cc`

**Action:** Forward to email

**Destination:** My verified Gmail address

After saving the configuration, Cloudflare began activating Email Routing.

![](/uploads/emailrouter.png)

### Step 4: Test incoming email

I sent a test message from another email account to `rodge@rmojado.cc`.

Initially, the message bounced with this error:

```
550 5.1.1 Address does not exist
```

At the time, Cloudflare Email Routing was still showing a syncing status.

After the configuration became active, incoming email worked.

**Lesson learned:** Before changing DNS records because of an initial delivery failure, check whether Email Routing has finished activating. For me, email routing fully activated after 7-10 mins.

## Part 2: Finding a Free Outbound SMTP Provider

Receiving email was only half the problem.

I still needed a way to send messages using my custom domain.

I initially looked at SMTP2GO because it offered a free SMTP relay plan.

However, when I tried registering, I couldn't find the Philippines in its country selection.

So I looked for another option.

That's when I tried [Brevo](https://www.brevo.com/pricing/). -- Not Sponsored.

Brevo offered a free plan with SMTP relay functionality, which was enough for my personal email requirements.

## Part 3: Configuring Brevo SMTP

### Step 1: Create a Brevo account

I registered with Brevo and completed the initial account setup, **WITHOUT CREDIT CARD! good job brevo!**

### Step 2: Add the sending domain

Inside Brevo, I added my domain:

`rmojado.cc`

Brevo provided the DNS records needed for domain verification and email authentication.

Since my domain was already managed by Cloudflare, the setup was mostly automatic. Brevo offered to configure the required DNS records through Cloudflare. I just had to authorize the connection and approve the DNS changes.

That saved me from manually copying each DNS record between Brevo and Cloudflare.

Once the records were added, I waited for Brevo to verify the domain before continuing with the SMTP setup.

### Step 3: Configure email authentication

Brevo automatically added the DNS records required for authenticating email from my domain after I authorized it to make the changes through Cloudflare.

The setup included the records Brevo needed for sender authentication, including DKIM and the appropriate domain verification information.

I still reviewed the DNS changes afterward rather than assuming everything was correct.

One thing worth remembering is that SPF shouldn't be configured as multiple independent SPF records for the same hostname. If you already use other services that send email for your domain, review the existing SPF configuration before making changes.

One important thing I learned is that you shouldn't create multiple independent SPF TXT records for the same domain.

If an SPF record already exists, review the configuration before making changes.

I followed the DNS authentication instructions provided by Brevo.

### Step 4: Generate an SMTP key

[https://app.brevo.com/settings/keys/smtp](https://app.brevo.com/settings/keys/smtp)

![image.png](/uploads/image.png)

Brevo uses an SMTP key for authentication.

This is different from your normal Brevo account password.

My SMTP configuration used:

| Setting | Value |
| ----------- | -------------------------- |
| SMTP server | `smtp-relay.brevo.com` |
| Port | `587` |
| Encryption | STARTTLS |
| Username | Brevo-generated SMTP login |
| Password | Brevo SMTP key |
| Sender | `rodge@rmojado.cc` |

**Never publish your SMTP key or store it directly in public source code.**

## Part 4: Testing SMTP Connectivity

Before configuring Gmail, I wanted to verify that my computer could communicate with Brevo's SMTP server.

I started with PowerShell.

### Testing port 587

I ran:

```
Test-NetConnection smtp-relay.brevo.com -Port 587
```

The result was:

```
TcpTestSucceeded : True
```

Good!

That confirmed TCP connectivity.

But I still needed to verify authentication and email submission.

### My first SMTP error

I initially tried using PowerShell's `Send-MailMessage` command.

That failed with:

```
5.7.0 Please authenticate first
```

Since `Send-MailMessage` uses an older SMTP implementation, I decided to test with something more modern.

I created a small .NET 10 console application using [MailKit](https://www.nuget.org/packages/mailkit/).

MailKit allowed me to test the SMTP connection, STARTTLS negotiation, authentication, and message submission separately.

The TLS connection worked.

But authentication initially failed.

```
535 5.7.8 Authentication failed
```

I checked the SMTP login, key formatting, and whether I was using the correct credential type.

Eventually, I encountered another error.

```
525 5.7.1 Unauthorized IP address
```

And that's where things got interesting.

## Part 5: The Unauthorized IP Problem

Brevo has security settings that can restrict SMTP access based on the connecting IP address.

Initially, I used a public-IP lookup service to identify the address I needed to authorize.

But my computer also used Netskope, which complicated things.

Depending on how traffic was routed, my browser and SMTP connections could appear to originate from different public IP addresses.

So the address I saw while browsing wasn't necessarily the address Brevo saw during SMTP authentication.

After reviewing the IP authorization settings and using the appropriate outbound IP, I successfully authenticated.

My MailKit test eventually reported:

```
TLS established: True
Authenticated: True
Email accepted by SMTP server.
```

And the test message arrived in Gmail.

Finally!

Or so I thought. Haha.

There was still one more problem.

## Part 6: Configuring Gmail to Send as My Domain

I wanted Gmail to remain my regular email interface.

That meant I needed to configure Gmail's **Send mail as** feature.

### Step 1: Open Gmail settings

In Gmail:

1. Click **Settings**.
2. Select **See all settings**.
3. Open **Accounts and Import**.
4. Find **Send mail as**.
5. Click **Add another email address**.

### Step 2: Enter the sender information

I used:

**Name:** Rodge Mojado

**Email:** `rodge@rmojado.cc`

### Step 3: Configure the SMTP connection

I entered the following settings:

```
SMTP Server: smtp-relay.brevo.com
Port: 587
Username: Your Brevo SMTP login
Password: Your Brevo SMTP key
Security: TLS
```

After completing verification, Gmail allowed me to select my custom address when composing messages.

![image.png](/uploads/image-1.png)

### Another unauthorized IP error

Here's something I initially overlooked.

When Gmail connects to an external SMTP server, that connection originates from Google's infrastructure.

Not from my laptop.

So even though I had already authorized my own SMTP connection in Brevo, Gmail could still be rejected because it connected from another IP address.

I kept encountering:

```
525 5.7.1 Unauthorized IP address
```

I considered authorizing Google's IP addresses, but that wasn't a practical long-term solution because Gmail uses distributed infrastructure.

Instead, I reviewed Brevo's unknown-IP blocking settings here: [https://app.brevo.com/security/authorised\_ips](https://app.brevo.com/security/authorised_ips)

For my setup, allowing authenticated SMTP connections without restricting them to a fixed list of source IP addresses was more practical. Deactivating SMTP Keys fixed the unathorized IP Address Issues.

![image.png](/uploads/image-2.png)

The SMTP login and private key were still required.

After adjusting the configuration, Gmail could send messages through Brevo successfully.

## Part 7: Testing Incoming and Outgoing Email

After completing everything, I tested both directions.

### Incoming test

I sent a message from another email account to:

`rodge@rmojado.cc`

**Result:** The message arrived in Gmail through Cloudflare Email Routing.

### Outgoing test

I composed an email in Gmail and selected:

`rodge@rmojado.cc`

as the sender.

Gmail submitted the message through Brevo.

**Result:** The recipient successfully received the email.

At that point, I had accomplished what I originally wanted.

I could send and receive email using my personal domain.

Without hosting an email server.

## What This Setup Doesn't Do

Although the configuration works, there are some limitations worth mentioning.

### This isn't a self-hosted mailbox

My messages are stored in Gmail.

Cloudflare handles incoming forwarding, while Brevo handles outbound delivery.

I'm not running my own IMAP mailbox server.

### It depends on third-party services

If Cloudflare, Brevo, or Gmail changes its features, policies, or limits, the configuration may need adjustments.

### Free plans have sending limits

Brevo's free plan has a daily sending allowance.

For my current personal usage, that's enough.

But someone sending larger volumes of email would need to review the provider's limits.

### Gmail compatibility may change

Google has announced changes to third-party email functionality beginning in January 2027.

Anyone following this setup should verify that Gmail still supports the required external SMTP workflow.

### Email authentication still matters

Successful delivery doesn't automatically mean SPF, DKIM, and DMARC all pass.

Those should be verified separately through message headers or appropriate email authentication tools.

## Could I Still Host Mailu?

Actually, yes.

At least one of the original obstacles has become easier to address.

Now that I've successfully configured an external SMTP relay, I could potentially use Brevo for outbound delivery from a self-hosted mail server.

But that still leaves inbound email.

A complete self-hosted mailbox needs a reliable way to receive incoming messages.

Because my connection uses CGNAT, that would require additional infrastructure or an appropriate inbound mail gateway.

So Mailu remains something I might experiment with later.

For now, though, I don't need it.

## What I Learned

This started with me wanting to host my own email server.

I already had a home lab, so I figured it would be another interesting service to run.

But after looking more closely at what I actually needed, I realized I could accomplish the same practical goal without adding another server.

Cloudflare handled incoming email.

Brevo handled outgoing email.

Gmail provided the inbox.

There were still plenty of things to troubleshoot, especially SMTP authentication and IP restrictions.

But eventually, everything worked.

And honestly, I'm happy with that.

**Sometimes solving a problem doesn't mean building more infrastructure. It means figuring out which parts you actually need.**

For now, `rodge@rmojado.cc` is working.

And that's one less service I have to maintain in my home lab.

Haha.