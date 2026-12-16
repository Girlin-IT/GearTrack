## Project checklist

### Setup
- [x] Repo created, starter pack committed as received
- [x] decisions.md template added
- [x] architecture-notes.md written and committed
- [x] GT-103 bug reproduced, "before" screenshot saved
- [x] Two stretch tickets chosen, choice logged in decisions.md

### Core tickets (all mandatory)
- [x] GT-103: XSS fixed in both render functions, "after" screenshot taken
- [x] GT-101: Checkout button, modal form, saveLoan called, both lists refresh
- [x] GT-102: Category dropdown, categories generated from the data
- [x] GT-104: returnLoan(), Mark Returned button, card leaves Active Loans, equipment available again

### Stretch tickets (pick 2)
- [x] Stretch 1: GT-105
- [x] Stretch 2: GT-106

### Checks across everything
- [x] All data access goes through dataService.js, none in app.js
- [x] Style rules followed: const by default, no var, camelCase, kebab-case CSS
- [x] Accessibility pass: keyboard use, form labels, focus, contrast
- [x] Borrower data handled sensibly (inputs validated, nothing shown that isn't needed)
- [x] Each ticket tested by hand, earlier tickets still work
- [x] Small commits with clear messages throughout

### ADRs (3 to 5 in total)
- [x] GT-103 ADR (mandatory)
- [x] GT-105 ADR (mandatory only if GT-105 is chosen)
- [x] Other ADRs on real decisions: alternatives, reasons, consequences
- [x] Note where AI was used and what I changed

### Walkthrough (5 to 8 min video, or about 1000 words with screenshots)
- [x] Explains why innerHTML with unsanitised input is a security risk
- [x] Shows each ticket working
- [x] Covers ethics: accessibility, data handling, security
- [x] Covers evaluation: choices against alternatives, honest AI use

### Deadlines
- [ ] Draft submitted by 2 Dec 2026
- [ ] Draft feedback actioned
- [x] Fresh clone runs cleanly
- [ ] Final submitted by 16 Dec 2026