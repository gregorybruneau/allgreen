---
title: Report a security problem
description: How to report a vulnerability privately, which versions are covered, and how the desktop app is signed today.
sidebar:
  order: 4
---

## Report a vulnerability

Please do not open a public issue for a security problem. Use GitHub's **Report a vulnerability** button, on the [Security tab of the repository](https://github.com/gregorybruneau/allgreen/security), to send a private report.

Say what you did, what happened, and what you expected. Steps to reproduce it help most.

## What counts

The security policy names three areas:

- **The local server** (`allgreen ui`, and the desktop app's): it must answer only the page it opened, on this computer. See [The local server](/allgreen/security/local-server/).
- **Secrets:** their values must never reach reports, the command line output or exported tests. See [How secrets are kept](/allgreen/security/secrets/).
- **The AI connection** (`allgreen mcp`): it must not read or write outside the projects it was given. See [What the AI sees](/allgreen/ai/what-the-ai-sees/).

## Supported versions

Only the latest version is supported: a fix comes in a new version, not in an older one.

Each version is published to npm from the project's GitHub workflow with npm's provenance, which lets you check that it was built from this repository. The desktop installers are attached to the [GitHub release](https://github.com/gregorybruneau/allgreen/releases) of the same version.

## How the project checks itself

- Every change is checked by automated tests, and the dependencies Allgreen ships are checked for known high-severity vulnerabilities (`pnpm audit`).
- Dependabot proposes dependency updates every week.
- The desktop app's build downloads Node and checks it against a fixed SHA-256 fingerprint: a mismatch stops the build.

## The desktop app's signature today

:::caution[Not signed for distribution yet]
- **macOS:** the app is signed "ad hoc", without a developer certificate, and it is not notarized by Apple. It is not fit for distribution yet: macOS may refuse to open it, or warn you.
- **Windows:** the installer is not signed. Windows may warn you that the publisher is unknown.
:::

- **Where builds come from:** the desktop app is built by the project's GitHub workflow, which keeps the Windows installer as a build file for 14 days. Nothing is published as a release.

Get the app only from the project's own GitHub repository.
