---
title: "When Pi-hole Couldn't Resolve My New Subdomain" 
description: "Troubleshooting a DNS resolution issue between two Pi-hole servers after creating a Cloudflare subdomain." 
pubDate: 2026-12-04 
category: "Troubleshooting" 
tags: 
- Pi-hole 
- DNS
- Cloudflare
- Networking 
draft: false
---
While setting up my personal portfolio, I encountered an interesting DNS issue.

I'd successfully deployed the website through Cloudflare, but my browser couldn't resolve the new subdomain.

Strangely enough, my existing subdomains were working perfectly.

## The problem
The new subdomain resolved correctly using Cloudflare's public DNS resolver:

```powershell
Resolve-DnsName portfolio.example.com -Server 1.1.1.1
```
But querying my primary Pi-hole returned an NXDOMAIN response.

```powershell
Resolve-DnsName portfolio.example.com -Server 192.168.1.3
```
My secondary Pi-hole, however, resolved it successfully.

```powershell
Resolve-DnsName portfolio.example.com -Server 192.168.1.60
```
## Narrowing it down
At this point, I knew:

The public DNS record existed.
Cloudflare's resolver returned valid results.
My secondary Pi-hole resolved the hostname.
My primary Pi-hole returned NXDOMAIN.
Existing subdomains still worked.
That suggested the problem was specific to the new hostname rather than a general DNS failure.

## The fix
I connected to my primary Pi-hole and ran:

```bash
sudo pihole reloaddns
```
After reloading Pi-hole's DNS configuration and cache, I tested the hostname again.

Resolve-DnsName portfolio.example.com -Server 192.168.1.3
This time, it resolved successfully.

## What I learned
The behavior was consistent with a stale negative DNS cache entry.

The primary Pi-hole may have cached an NXDOMAIN response before the new subdomain became available.

Reloading DNS cleared the issue without requiring changes to Cloudflare or restarting the entire server.

One useful reminder: when troubleshooting DNS, query individual resolvers directly.

A hostname working through one DNS server doesn't necessarily mean every resolver has the same answer.
