## Project checklist

### Setup
- [x] Repo created, starter pack committed as received
- [x] decisions.md template added
- [ ] architecture-notes.md written and committed
- [x] GT-103 bug reproduced, "before" screenshot saved
- [ ] Two stretch tickets chosen, choice logged in decisions.md

### Core tickets (all mandatory)
- [ ] GT-103: XSS fixed in both render functions, "after" screenshot taken
- [ ] GT-101: Checkout button, modal form, saveLoan called, both lists refresh
- [ ] GT-102: Category dropdown, categories generated from the data
- [ ] GT-104: returnLoan(), Mark Returned button, card leaves Active Loans, equipment available again

### Stretch tickets (pick 2)
- [ ] Stretch 1: GT-___
- [ ] Stretch 2: GT-___

### Checks across everything
- [ ] All data access goes through dataService.js, none in app.js
- [ ] Style rules followed: const by default, no var, camelCase, kebab-case CSS
- [ ] Accessibility pass: keyboard use, form labels, focus, contrast
- [ ] Borrower data handled sensibly (inputs validated, nothing shown that isn't needed)
- [ ] Each ticket tested by hand, earlier tickets still work
- [ ] Small commits with clear messages throughout

### ADRs (3 to 5 in total)
- [ ] GT-103 ADR (mandatory)
- [ ] GT-105 ADR (mandatory only if GT-105 is chosen)
- [ ] Other ADRs on real decisions: alternatives, reasons, consequences
- [ ] Note where AI was used and what I changed

### Walkthrough (5 to 8 min video, or about 1000 words with screenshots)
- [ ] Explains why innerHTML with unsanitised input is a security risk
- [ ] Shows each ticket working
- [ ] Covers ethics: accessibility, data handling, security
- [ ] Covers evaluation: choices against alternatives, honest AI use

### Deadlines
- [ ] Draft submitted by 2 Dec 2026
- [ ] Draft feedback actioned
- [ ] Fresh clone runs cleanly
- [ ] Final submitted by 16 Dec 2026