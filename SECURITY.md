# Security Policy

## Supported versions

The latest version on the default branch is the only version currently receiving security fixes. MaintainerDesk is an early MVP.

## Reporting a vulnerability

Please do not report suspected vulnerabilities in a public issue. Use GitHub's **Report a vulnerability** option in the repository's Security tab when it is enabled. If private vulnerability reporting is unavailable, contact a repository maintainer privately through the contact information on their GitHub profile.

Include a description, steps to reproduce, and potential impact. Please allow maintainers reasonable time to investigate before public disclosure.

## Scope and data handling

MaintainerDesk is a static browser application. It requests public GitHub REST API data without credentials and stores workspace preferences, notes, bookmarks, and drafts in the browser's `localStorage`. Do not put secrets or sensitive personal information in local notes. Reports about upstream GitHub API behavior should also be sent to GitHub when appropriate.
