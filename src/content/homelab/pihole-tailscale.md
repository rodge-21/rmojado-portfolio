---
title: Pi-hole and Tailscale DNS
description: Using Pi-hole as a DNS resolver for devices connected through Tailscale.
categories:
  - Troubleshooting
  - Tutorials
  - Networking
status: Working
technologies:
  - Pi-hole
  - Tailscale
  - Linux
featured: true
draft: false
---
## Overview

I use Pi-hole for DNS filtering in my home lab and Tailscale to connect devices remotely.

One of the things I wanted was to make my Pi-hole DNS resolver accessible to devices connected through my Tailscale network.

## The Setup

My setup uses:

- Pi-hole for DNS filtering.
- Tailscale for private network connectivity.
- Linux for hosting the DNS service.

## What I Learned

One issue I encountered was that Pi-hole initially wouldn't accept DNS queries arriving through the Tailscale interface.

The solution involved adjusting Pi-hole's DNS interface settings to permit queries from the Tailscale network.

I also learned that DNS caching can complicate troubleshooting, especially when newly created domains initially return NXDOMAIN responses.

## Related Notes

[When Pi-hole Couldn't Resolve My New Subdomain](/notes/pihole-dns-cache/)
