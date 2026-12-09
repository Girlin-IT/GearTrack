## 001 - Fix XSS with createElement and textContent
Date: 30 Nov 2026
Ticket: GT-103

Went with createElement and textContent instead of a clean-up helper, because a helper only works if I remember to use it every time. Full write-up in ADR 001 (Architecture-notes.md).