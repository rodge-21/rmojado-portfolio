---
title: AD Toolbox
description: >-
  A Windows desktop application built with C#, .NET 10, and Avalonia to simplify
  Active Directory administration without requiring RSAT, developed through
  real-world troubleshooting, performance optimization, and integration testing.
categories:
  - Automation
  - Infrastructure
status: In progress
technologies:
  - C#
  - .NET 10
  - Avalonia
featured: true
draft: false
githubUrl: https://github.com/rodge-21/ad-toolbox
downloadUrl: https://github.com/rodge-21/ad-toolbox/releases/download/v1.0.0/ADToolbox-v1.0.0-win-x64.zip
coverImage: /uploads/Designer (6).png
---
# Building AD Toolbox: A Faster, RSAT-Free Approach to Active Directory Administration

## It Started with a Frustratingly Simple Task

If you've worked in IT support, you've probably spent a considerable amount of time using Active Directory Users and Computers (ADUC).

Someone forgets their password.

Another user gets locked out.

A new employee needs an account created.

Or perhaps you need to move a computer object into another Organizational Unit (OU).

These are ordinary Active Directory administration tasks. Nothing particularly complicated.

But what happens when you're administering an Active Directory environment located thousands of kilometers away?

In my case, I'm working from the Philippines while the Active Directory infrastructure I administer is hosted in the United States.

That introduces another challenge: **network latency**.

Whether I'm connecting through Remote Desktop Protocol (RDP) to a remote server or using RSAT on my local workstation, the experience can become frustrating.

Opening account properties, navigating organizational units, and performing administrative actions can take longer than expected.

One particularly annoying experience involves moving directory objects through drag-and-drop.

Imagine trying to move an object into the correct OU while the interface is responding slowly.

A delayed mouse movement or sluggish interface can make something that should be straightforward unnecessarily frustrating.

And when you're handling multiple support requests, those small delays add up.

I started wondering whether there was a better way to handle the Active Directory tasks I performed most frequently.

Not necessarily something that would replace ADUC.

Just a lightweight application focused on the operations I actually needed.

**Search for an account. View its information. Reset a password. Unlock a user. Done.**

That was the original idea behind AD Toolbox.

Of course, what started as a relatively small idea eventually became a much larger development project.

---

## What I Wanted AD Toolbox to Do

Before development became more complicated, the initial requirements were fairly straightforward.

I wanted a Windows desktop application that could:

1. Connect to an Active Directory domain.
2. Authenticate using an authorized administrative account.
3. Search for users and other directory objects.
4. Display relevant account information.
5. Reset user passwords.
6. Generate passwords when needed.
7. Unlock locked accounts.
8. Perform administrative actions without repeatedly navigating through ADUC.

There was also an important usability requirement.

**The application needed to feel responsive, particularly when communicating with a geographically distant domain controller.**

That didn't mean eliminating network latency.

The application would still need to communicate with Active Directory over the network.

The objective was to reduce unnecessary interface interactions and provide more direct workflows for common administrative operations.

As development progressed, additional features became possible, including user cloning, group management, computer administration, and bulk import.

But the original password-reset and account-unlocking workflows remained central to the project.

---

## Choosing the Technology Stack

AD Toolbox was developed primarily using C# and the .NET ecosystem.

### Programming Language

According to GitHub's language analysis of the AD Toolbox v1 stable repository:

**C#: 100%**

That doesn't mean other technologies weren't involved. GitHub's language statistics measure recognized source-code composition rather than every framework, library, or administrative tool used during development.

### Frameworks and Technologies

| Technology | Purpose |
| ------------------- | ---------------------------------------- |
| C# | Primary application language |
| .NET 10 | Application framework |
| Avalonia UI | Desktop graphical interface |
| .NET Directory APIs | Active Directory communication |
| LDAP | Directory searches and operations |
| PowerShell | Supporting administration and testing |
| Microsoft Graph | Experimental Microsoft Entra integration |
| xUnit | Automated testing |
| GitHub Copilot | AI-assisted development |

C# was a natural choice because of its support for Windows desktop application development and the .NET libraries available for working with Windows infrastructure.

Avalonia was selected because it offered a modern, free UI framework.

The intention was to build an application that looked and behaved like a desktop administration utility rather than a collection of scripts wrapped in a basic graphical interface.

However, one of the most important architectural decisions came after development had already started.

---

## The Discovery That Changed the Application: No RSAT Required

Initially, I thought AD Toolbox would work by placing existing PowerShell commands behind buttons.

Something like:

```
Get-ADUser
```

For searching users.

```
Set-ADAccountPassword
```

For resetting passwords.

```
Unlock-ADAccount
```

For unlocking accounts.

It sounded simple enough.

Create a button, execute the corresponding command, and display the result.

But that approach would introduce a dependency on the ActiveDirectory PowerShell module, typically installed through Remote Server Administration Tools (RSAT).

I wanted to avoid requiring administrators to install additional management tools before using AD Toolbox.

While exploring the available .NET libraries, I discovered that C# could communicate with Active Directory directly.

That changed the direction of the application.

Instead of building a graphical wrapper around RSAT PowerShell commands, I started implementing directory operations through .NET.

### How AD Toolbox Communicates with Active Directory

The application's core Active Directory functionality uses .NET directory APIs and LDAP-based operations.

This allows it to perform supported directory operations without requiring the ActiveDirectory PowerShell module to be installed on the workstation.

That includes operations such as:

- Searching for directory objects.
- Retrieving account information.
- Resetting passwords.
- Unlocking accounts.
- Managing group memberships.
- Creating and cloning users.

**One of AD Toolbox's defining features is that its core Active Directory administration does not require RSAT or the ActiveDirectory PowerShell module.**

This doesn't mean the application bypasses Active Directory security.

It still requires:

- Network connectivity to an appropriate domain controller.
- Valid domain credentials.
- Sufficient permissions for the requested operation.
- Access to the required directory services.

For example, resetting another user's password still requires appropriate Active Directory permissions.

The advantage is that the administrative functionality is implemented within the application rather than depending on separately installed RSAT cmdlets.

This became particularly useful when working toward a portable Windows executable.

---

## Development Prerequisites

For anyone interested in exploring or building AD Toolbox from source, the development environment used the following components.

### Required Development Tools

**.NET 10 SDK**

The .NET SDK provides the tools needed to compile and publish the application.

A basic verification command is:

```
dotnet --version
```

**C# Development Environment**

A development environment capable of working with .NET projects is required.

**Git**

Git is used to obtain and manage the source code.

**Active Directory Test Environment**

A test domain is strongly recommended.

Because AD Toolbox performs administrative operations, testing against fictional accounts in a controlled directory environment is preferable to experimenting directly with production users.

### Runtime Requirements

The portable Windows build was developed with the goal of reducing installation prerequisites.

A self-contained .NET publication can include the required runtime.

However, the application still needs appropriate directory connectivity and permissions.

**Portable does not mean permission-free.**

---

# Milestone 1: Connecting and Authenticating to Active Directory

The first major milestone was establishing a successful Active Directory connection.

Before resetting passwords or managing users, the application needed to authenticate and communicate with a domain.

This involved more than simply opening an LDAP connection.

I also wanted the authenticated context to remain available to the administrative operations performed afterward.

For example:

1. Connect to the domain.
2. Authenticate using the supplied credentials.
3. Search for a user.
4. Open the user's management window.
5. Reset the password using the authorized connection context.

The application needed to maintain the relationship between the authenticated session and the operations being performed.

This led to the use of a connection-session model.

### ConnectionSession

The application used a `ConnectionSession` object to represent an active directory connection.

Management windows received the appropriate session information so they could perform operations within the authenticated context.

This was important because I didn't want every administrative action to behave like an unrelated connection attempt.

The connection architecture also became relevant later when we discovered a security issue involving disconnecting while management windows remained open.

But at this stage, the immediate goal was straightforward.

**Establish a connection, authenticate successfully, and retrieve directory information.**

Once that worked, development moved toward searching and user management.

![image.png](/uploads/image-7.png)

*Figure 1. Connecting to an Active Directory domain using the application's authentication interface.*

---

# Milestone 2: Searching for Directory Objects

After establishing connectivity, the next challenge was retrieving Active Directory objects.

The application needed to search for users, computers, and groups.

Search results also needed to provide enough information for administrators to identify the correct object before performing an action.

This was especially important for password resets.

Selecting the wrong account could have real consequences.

The search functionality therefore became the entry point for the application's management workflows.

### Working with LDAP

LDAP provides a way to query directory objects and retrieve their attributes.

During development, we explored directory searching through .NET APIs, including the behavior of `DirectorySearcher`.

The application needed to retrieve relevant attributes without unnecessarily slowing down the interface.

However, search performance became one of the most challenging parts of the entire project.

And honestly, this was where development started becoming more complicated than I initially expected.

---

# Milestone 3: The Search Performance Problem

The original motivation for AD Toolbox involved reducing the frustration of administering a remote Active Directory environment.

So naturally, performance mattered.

I wanted the application to feel faster and more convenient than repeatedly interacting with ADUC over a high-latency connection.

But during development, we encountered a problem.

**Directory initialization and searching could take considerably longer than expected.**

At certain stages, the application appeared to spend a long time preparing directory services before search results became available.

That wasn't the experience I wanted.

### Investigating the Delay

Rather than repeatedly changing the interface, we started measuring what was happening.

We investigated:

- Directory initialization.
- LDAP query execution.
- Search result retrieval.
- Caching.
- UI rendering.
- The time required to display the first result.

This helped us distinguish the time spent preparing directory services from the time spent performing an actual search.

One recorded diagnostic session showed:

```
WARMUP_COMPLETED
ElapsedMs = 11807
WasWarmupCompleted = True
```

After warmup, the same session recorded:

```
FIRST_RESULT_RENDERED
ElapsedMs = 2170
 
UI_SUCCESS
ElapsedMs = 2956
```

These measurements were useful because they showed that initialization and searching were separate performance concerns.

We also observed faster results under some warmed-up search conditions.

However, these were application-specific measurements.

They were not controlled comparative benchmarks against ADUC.

### Making Initialization Visible

Another improvement involved communicating what the application was doing.

Instead of leaving the administrator wondering whether the application had frozen, we introduced directory initialization and readiness feedback.

The interface could indicate that directory services were still being prepared.

This didn't eliminate the waiting time.

But it made the application's behavior easier to understand.

We continued investigating search performance and improving the underlying workflow.

### What This Stage Taught Me

Performance troubleshooting isn't always about immediately making code execute faster.

Sometimes the first step is identifying where the delay actually occurs.

And sometimes improving the user's understanding of the operation is just as important as reducing the delay itself.

![image.png](/uploads/image-8.png)

![image.png](/uploads/image-12.png)

*Figure 2. Directory initialization feedback and search functionality.*

---

# Milestone 4: Password Reset and Account Unlocking

With connectivity and searching established, development returned to the features that originally motivated the project.

Password resets and account unlocking.

These were the operations I most wanted AD Toolbox to simplify.

## Resetting a Password Manually

The application supports resetting a selected user's password by supplying a new password.

The workflow was designed around selecting the correct account and performing the operation through the authenticated directory session.

## Generating a Password

Another option allows the application to generate a password for the reset workflow.

This reduces the need to manually invent a password during routine support activities.

The generated-password workflow also needed to fit within the application's existing authentication and administrative context.

## Unlocking an Account

Account unlocking became another core feature.

The application retrieves account lockout information and provides an unlock action when appropriate.

Rather than treating unlocking as an unrelated utility, it became part of the User Management workflow.

### Why These Three Features Matter

If someone wants to try AD Toolbox for the first time, these are the operations I'd recommend exploring in a test environment:

1. Reset a user's password manually.
2. Reset a user's password using the generated-password option.
3. Unlock a locked account.

These represent the application's original purpose.

They are also common operations that IT support administrators will immediately recognize.

Later testing against my personal Active Directory lab confirmed successful password reset and account unlocking operations.

![image.png](/uploads/image-9.png)

![image.png](/uploads/image-10.png)

*Figure 3. Password management and account-unlocking functionality.*

---

# Milestone 5: Expanding User Management

Once the core account operations were working, additional functionality became useful.

The User Management window evolved to display information commonly needed during troubleshooting.

This included:

- Display name.
- sAMAccountName.
- User Principal Name.
- Email address.
- Distinguished Name.
- Account status.
- Lockout status.
- Group memberships.
- Manager information.

The application also gained workflows for group membership changes, user cloning, and moving directory objects.

These features weren't part of the original password-reset idea.

They emerged as the application became more useful for broader administrative tasks.

![image.png](/uploads/image-13.png)

---

# Milestone 6: User Cloning Was More Complicated Than Expected

User cloning became one of the more interesting development challenges.

The goal was to create a new Active Directory account using selected information from an existing user.

This could simplify scenarios where a new account needed similar attributes or group memberships.

The workflow included options for copying selected information such as:

- Group memberships.
- Manager assignment.
- Department.
- Job description.

But not every Active Directory attribute behaves the same way.

### The Manager Attribute

The Active Directory `manager` attribute references another directory object using its distinguished name.

That makes it different from copying a simple text value.

During development, we encountered errors while attempting to copy manager information.

We also encountered directory referral errors when copying certain other attributes.

At one point, the application could successfully create a cloned account while reporting failures for individual attribute-copy operations.

That was an important discovery.

**Creating the account successfully didn't necessarily mean every selected attribute had been copied successfully.**

We investigated how the application retrieved and wrote directory attributes.

The cloning workflow was subsequently improved and included in integration testing.

Later testing against the personal lab confirmed successful user cloning with attributes and group memberships.

![image.png](/uploads/image-14.png)

*Figure 4. User cloning options and the source-to-target account workflow.*

---

# Milestone 7: Discovering a Security Issue During Disconnect

One of the most important problems we encountered wasn't related to LDAP performance or user cloning.

It involved disconnecting from Active Directory.

During testing, I noticed that disconnecting from the domain in the main application window didn't necessarily close management windows that were already open.

That concerned me.

Imagine disconnecting from a domain while a User Management window remains open.

If that window still has access to the previous authenticated session, administrative actions might remain available.

That's not acceptable behavior for a tool capable of modifying directory objects.

### Investigating the Session Lifecycle

We traced how the active connection session was passed between the main application and management windows.

The investigation identified that the disconnect process wasn't consistently invalidating the active session and closing every dependent window.

The solution involved introducing centralized session and window management.

Two supporting components were added:

**SessionWindowRegistry**

Tracks windows associated with an active directory session.

**SessionSecurityCoordinator**

Coordinates session invalidation and closes registered management windows when a connection is terminated.

### Testing the Fix

After implementation, I tested disconnecting while management windows were open.

This time, the associated windows closed when the session ended.

That was an important improvement.

Not because it introduced a new visible feature, but because it addressed a security concern discovered through testing.

It also reinforced why administrative applications need to be tested beyond their normal workflows.

---

# Milestone 8: Computer, Group, and Bulk User Administration

As AD Toolbox evolved, development expanded beyond individual user accounts.

Additional workflows included:

- Computer management.
- Group management.
- Organizational unit operations.
- Moving directory objects.
- Bulk user creation.

### Organizational Unit Retrieval

One issue appeared when testing object movement between different Active Directory environments.

An operation that successfully retrieved organizational units in one domain returned no results in another.

The second domain contained organizational units, so the investigation focused on how the application retrieved them.

We examined directory search roots, domain-specific behavior, and caching.

This was another reminder that a feature working in one environment doesn't automatically mean it will work identically everywhere.

### Bulk User Import

Bulk user creation became another milestone.

The import workflow used a CSV template containing fields such as:

```
FirstName,LastName,Email,Department,Manager
```

This allowed multiple fictional accounts to be prepared for testing.

Later integration testing confirmed successful bulk user import against the personal Active Directory lab.

![image.png](/uploads/image-15.png)

*Figure 5. CSV-based user creation workflow.*

---

# Milestone 9: Exploring Microsoft Entra Through Microsoft Graph

After establishing the core Active Directory functionality, I became interested in whether AD Toolbox could also retrieve information from Microsoft Entra ID.

This introduced another set of technologies and requirements.

Traditional Active Directory administration and Microsoft Entra management use different interfaces and authentication models.

For Microsoft Entra, the application needed to work with Microsoft Graph.

### Development Tenant

I created a personal Microsoft Entra development environment to explore the integration.

The work involved:

- Application registration.
- Authentication.
- Microsoft Graph permissions.
- Retrieving users.
- Retrieving devices.
- Retrieving groups.

The initial proof of concept successfully retrieved directory information from the development tenant.

### Current Limitations

**Microsoft Entra functionality remains experimental and read-only.**

We haven't validated it against the corporate environment because an approved sandbox and the required permissions weren't available.

Anyone exploring this functionality needs an appropriately configured application registration and permissions in a tenant they are authorized to access.

The successful development proof of concept should not be interpreted as complete Microsoft Entra administration support.

![image.png](/uploads/image-16.png)

*Figure 6. Read-only directory information retrieved from the development tenant.*

---

# Milestone 10: Testing Against an Independent Active Directory Lab

After developing the application, I wanted to verify its functionality outside the original development environment.

I used my personal Active Directory lab:

```
mojadolab.local
```

This provided a controlled environment where administrative operations could be tested using fictional accounts.

### Integration Testing

The recorded tests included:

| Operation | Result |
| --------------------------------------- | ------ |
| Domain connection | Passed |
| Directory searching | Passed |
| Password reset with authentication | Passed |
| Account unlocking | Passed |
| Add user to group | Passed |
| Remove user from group | Passed |
| User cloning with attributes and groups | Passed |
| Bulk user import | Passed |

The independent source was also built using .NET 10, with two xUnit tests passing at a recorded checkpoint.

These tests provided evidence that the core Active Directory workflows functioned against a real test directory.

However, they don't establish compatibility with every possible Active Directory configuration.

Testing in another environment remains important before considering production use.

![image.png](/uploads/image-17.png)

*Figure 7. Integration testing against the personal Active Directory lab.*

---

# Milestone 11: Packaging AD Toolbox as a Portable Application

Another goal was reducing the prerequisites needed to run AD Toolbox.

Since the application didn't require RSAT for its core Active Directory operations, I also wanted to avoid requiring administrators to install the .NET runtime separately.

This led to experimenting with .NET's self-contained publishing capabilities.

### Self-Contained Publishing

The application was published for Windows x64 using options such as:

```
dotnet publish ".\ADToolbox.UI\ADToolbox.UI.csproj" -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:PublishTrimmed=false
```

The publishing configuration was designed to bundle the application and its required runtime components.

### Native Dependencies

Initial single-file publishing attempts still produced additional native libraries.

Further publishing options were investigated to improve packaging.

Single-file compression was also explored.

Throughout this process, I deliberately avoided trimming the application because removing dependencies could introduce runtime compatibility problems.

The goal wasn't simply to produce the smallest executable possible.

It was to produce a portable application that continued to function correctly.

### No RSAT, But Still Requires Authorization

Even with self-contained publishing, AD Toolbox doesn't bypass Active Directory permissions.

Administrators still need valid credentials, appropriate privileges, and network access to the domain controller.

---

# Trying AD Toolbox Yourself

If you regularly administer Active Directory, some of the problems that motivated AD Toolbox may sound familiar.

The application isn't intended to replace every feature of ADUC.

Its focus is on simplifying common administrative workflows through a dedicated interface.

### Start with a Lab

I'd recommend testing AD Toolbox against a controlled Active Directory environment before considering production use.

Start with fictional accounts and try:

1. Connecting to a domain.
2. Searching for a user.
3. Resetting a password manually.
4. Resetting a password using the generated-password option.
5. Unlocking a locked account.

These operations demonstrate the original purpose of the application.

Afterward, you can explore group membership management, user cloning, and bulk import.

### Explore the Source

The independently tested personal version is intended to provide a way for others to inspect the implementation, build it, and experiment with the project.

Readers interested in the source can explore the C# application structure, directory services, and Avalonia UI implementation.

The personal repository and release links should be used here once their exact public destinations and redistribution status are confirmed.

### Building from Source

For a source build, the basic process involves:

1. Obtaining the repository.
2. Installing the .NET 10 SDK.
3. Restoring dependencies.
4. Building the solution.
5. Running the application against an authorized test directory.

The exact commands and project paths should follow the repository's published build instructions.

### Downloading the Executable

A portable Windows executable can simplify testing without requiring a separate .NET runtime installation.

However, AD Toolbox isn't code-signed.

Before downloading or running an unsigned administrative utility, readers should review the source, release information, checksums, and available security-scan evidence.

A SmartScreen warning should not simply be ignored.

---

# What I Learned from Building AD Toolbox

AD Toolbox started with a relatively small goal.

I wanted to make routine Active Directory administration less frustrating, particularly when working across a high-latency connection.

The original idea was to simplify searching, password resets, and account unlocking.

But implementing those features introduced challenges involving authentication, LDAP queries, directory attributes, session management, performance, and testing.

Some of the most important improvements came from problems discovered along the way.

The search performance investigation taught me to measure individual stages rather than assume where the delay occurred.

The cloning issues showed why successful account creation doesn't guarantee that every attribute was copied correctly.

The disconnect-session issue demonstrated that application security involves more than simply authenticating successfully.

And the independent lab testing helped distinguish working functionality from code that merely compiled.

GitHub Copilot and Microsoft Copilot were part of the development process, particularly when working through unfamiliar code and implementation challenges.

But generated code still needed to be reviewed and tested against the intended behavior.

**Getting an application to compile is one thing. Getting it to behave correctly under real conditions is another.**

AD Toolbox continues to evolve.

The core Active Directory workflows have been tested against my personal lab, while Microsoft Entra integration remains experimental.

There's still room for additional testing, improvements, and development.

But the application has already achieved the original goal of bringing frequently used Active Directory operations into a more focused interface.

And if you've ever waited for ADUC to respond while trying to reset a password on a domain controller halfway around the world, you'll probably understand why I started building it.

Haha.

---