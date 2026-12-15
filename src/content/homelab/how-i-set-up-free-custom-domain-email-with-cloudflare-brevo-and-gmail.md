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

## The Setup I Ended Up Using

I decided to combine three services:

| Service | Purpose |
| ------------------------ | ---------------------------------------- |
| Cloudflare Email Routing | Receive and forward incoming messages |
| Brevo SMTP | Send outgoing messages |
| Gmail | Read messages, compose emails, and reply |

### Incoming email

When someone sends a message to:

`rodge@rmojado.cc`

Cloudflare receives the message and forwards it to my existing Gmail address.

I can read the email in Gmail without operating my own IMAP server.

### Outgoing email

When I compose a message in Gmail and select `rodge@rmojado.cc` as the sender, Gmail connects to Brevo's SMTP relay.

Brevo then handles delivering the message to its recipient.

The result is a working custom-domain email setup without hosting a mailbox server.

## Part 1: Configuring Cloudflare Email Routing

Since my domain was already registered and managed through Cloudflare, this was a convenient starting point.

### Step 1: Enable Email Routing

In the Cloudflare dashboard:

1. Select your domain.
2. Open **Email Routing**.
3. Enable the service.
4. Allow Cloudflare to configure the required email-routing DNS records.

Cloudflare provides MX records that direct incoming email to its routing infrastructure.

**Important:** If your domain already uses another email provider, review the existing MX records before replacing them.

### Step 2: Verify the destination inbox

I added my existing Gmail address as the forwarding destination.

Cloudflare sent a verification message to that inbox.

After confirming the address, it became available as a destination for routing rules

![](/uploads/emailrouter.png)

### Step 3: Create the custom address

I created the following routing rule:

**Custom address:** `rodge@rmojado.cc`

**Action:** Forward to email

**Destination:** My verified Gmail address

After saving the rule, Cloudflare began activating the configuration.

### Step 4: Test incoming email

I sent a message from another email account to:

`rodge@rmojado.cc`

The message eventually arrived in Gmail.

There was a small issue during initial setup.

Cloudflare Email Routing was still syncing, and my first test returned:

```
550 5.1.1 Address does not exist
```

The sending server reached Cloudflare, but Cloudflare didn't recognize the recipient at that moment.

After the routing configuration became active, incoming delivery worked.

**Lesson learned:** Before troubleshooting DNS records unnecessarily, check whether **Email Routing has finished activating which for me took at least 7-10 mins.**

## Part 2: Finding a Free Outbound SMTP Service

Receiving email was only half the problem.

I still needed to send messages using my custom domain.

Cloudflare Email Routing handled incoming mail, but I needed an outbound SMTP provider for my Gmail configuration.

I explored a few options.

One was SMTP2GO, which offered a free sending allowance.

However, I couldn't find the Philippines in its country selection during registration.

So I tried Brevo instead.

Brevo offered a free plan with SMTP relay functionality.

For my personal email usage, that was enough to start experimenting.