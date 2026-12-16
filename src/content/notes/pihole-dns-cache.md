---
title: When Pi-hole Couldn't Resolve My New Subdomain
description: >-
  How I isolated a DNS resolution failure to one Pi-hole resolver while setting
  up a Cloudflare subdomain.
pubDate: 2026-12-04
categories:
  - Troubleshooting
  - Networking
  - Cloud & Services
tags:
  - Pi-hole
  - DNS
  - Cloudflare
draft: false
---
![Official Pi-hole logo](https://raw.githubusercontent.com/pi-hole/docs/master/docs/images/logo.svg)

*Pi-hole logo: [official Pi-hole documentation](https://docs.pi-hole.net/). This is an independent troubleshooting note, not affiliated with or endorsed by Pi-hole.*

While setting up my personal portfolio, I ran into a strange DNS issue. The site had deployed successfully through Cloudflare, but my browser couldn't resolve the new subdomain. Existing subdomains worked normally.

## The problem

I first queried Cloudflare's public resolver directly:

```powershell
Resolve-DnsName portfolio.example.com -Server 1.1.1.1
```

**Observed result (hostname anonymized):**

```text
Name                   Type TTL Section IPAddress
----                   ---- --- ------- ---------
portfolio.example.com  AAAA 300 Answer  2606:4700:3032::ac43:be10
portfolio.example.com  AAAA 300 Answer  2606:4700:3037::6815:395e
portfolio.example.com  A    300 Answer  104.21.57.94
portfolio.example.com  A    300 Answer  172.67.190.16
```

Public DNS was resolving the new hostname. Then I queried my primary Pi-hole directly:

```powershell
Resolve-DnsName portfolio.example.com -Server 192.168.1.3
```

**Observed error (hostname anonymized; excerpt of the actual PowerShell error):**

```text
Resolve-DnsName : portfolio.example.com : DNS name does not exist
CategoryInfo          : ResourceUnavailable: (portfolio.example.com:String) [Resolve-DnsName], Win32Exception
FullyQualifiedErrorId : DNS_ERROR_RCODE_NAME_ERROR,Microsoft.DnsClient.Commands.ResolveDnsName
```

Next, I queried the secondary Pi-hole:

```powershell
Resolve-DnsName portfolio.example.com -Server 192.168.1.60
```

**Observed result (hostname anonymized):**

```text
Name                   Type TTL Section IPAddress
----                   ---- --- ------- ---------
portfolio.example.com  AAAA 300 Answer  2606:4700:3037::6815:395e
portfolio.example.com  AAAA 300 Answer  2606:4700:3032::ac43:be10
portfolio.example.com  A    300 Answer  104.21.57.94
portfolio.example.com  A    300 Answer  172.67.190.16
```

So Cloudflare and the secondary Pi-hole resolved the new hostname, but the primary Pi-hole returned NXDOMAIN.

## Narrowing it down

I also checked an existing subdomain against both Pi-hole servers:

```powershell
Resolve-DnsName existing.example.com -Server 192.168.1.60
Resolve-DnsName existing.example.com -Server 192.168.1.3
```

**Observed result:** Both resolvers returned the same Cloudflare A and AAAA address set for that existing subdomain (the address order differed). That told me the primary Pi-hole wasn't failing for every hostname under the domain.

At this point, the evidence was:

- The new public DNS record was resolvable through `1.1.1.1`.
- The secondary Pi-hole resolved the new hostname.
- The primary Pi-hole returned `DNS_ERROR_RCODE_NAME_ERROR` for the new hostname.
- Both Pi-hole servers resolved an existing subdomain.

A stale negative DNS cache entry on the primary was a plausible explanation, but I hadn't inspected the cache directly.

## The fix

On the primary Pi-hole, I ran:

```bash
sudo pihole reloaddns
```

Then I tested it again from Windows:

```powershell
Resolve-DnsName portfolio.example.com -Server 192.168.1.3
```

**Verified outcome:** The primary Pi-hole resolved the new subdomain successfully after the DNS reload. I didn't save the complete post-fix response, so I'm not reproducing a made-up output here.

## What I learned

The behavior was consistent with a stale cached NXDOMAIN response, though the exact cache entry wasn't independently confirmed. Reloading Pi-hole DNS fixed the issue without changing Cloudflare DNS records or restarting the container.

When DNS behaves inconsistently, querying each resolver directly can quickly show whether the problem is public DNS, one local resolver, or the client-side DNS path.

*Note: Public hostnames have been replaced with `example.com` names in the command examples and output. The error identifier and returned IP addresses are from the original diagnostics; error output is shortened for readability.*

## References

- [Pi-hole official website](https://pi-hole.net/)
- [Pi-hole documentation](https://docs.pi-hole.net/)
- [Pi-hole trademark and brand guidelines](https://pi-hole.net/trademark-rules-and-brand-guidelines/)
