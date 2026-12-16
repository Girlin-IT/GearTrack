## 001 - Fix XSS with createElement and textContent
Date: 30 Nov 2026
Ticket: GT-103

Went with createElement and textContent instead of a clean-up helper, because a helper only works if I remember to use it every time. Full write-up in ADR 001 (Architecture-notes.md).

## 002 - Keep returned loans instead of deleting them
Date: 7 Dec 2026
Ticket: GT-104

Marked the loan as 'returned' and kept it in storage, and made the Active Loans list show only active ones. Deleting it would have lost the history, and the starter code already had a 'returned' status. Full write-up in ADR 002 (Architecture-notes.md).

## 003 - Use the built-in dialog element for the checkout form
Date: 8 Dec 2026
Ticket: GT-101

Used the native dialog element with showModal instead of building my own overlay, because the browser handles focus and Escape for me. I also check the form fields and then check again in saveLoan, so a bad loan can't get saved. Full write-up in ADR 003.

## 004 - Build the category dropdown from the data
Date: 12 Dec 2026
Ticket: GT-102

The categories come from the equipment data, so a new category appears without changing any code. The chosen category stays selected after a checkout or return. Full write-up in ADR 004.

## 005 - Chose GT-105 and GT-106 as my stretch tickets
Date: 12 Dec 2026
Ticket(s): GT-105, GT-106

Picked GT-105 because it builds on the loan cards I'd already made and its ADR is mandatory, and GT-106 because it's the smallest of the other three. GT-107 and GT-108 are bigger, so I left them out.

## 006 - Work out overdue loans by comparing date strings
Date: 12 Dec 2026
Ticket: GT-105

Compare the due date and today's date as YYYY-MM-DD text, because that format sorts in the right order and avoids timezone problems with Date objects. A loan due today is not overdue. I also show the word "Overdue" on the card so it doesn't rely on colour. Full write-up in ADR 005.

## 007 - Live search with a 300ms debounce
Date: 15 Dec 2026
Ticket: GT-106

The search matches the name or id with upper and lower case ignored, and it works together with the category dropdown so both filters apply at once. I used a 300ms debounce so the list only updates when I stop typing, not on every key. The search text stays in the box when the lists refresh after a checkout or return. This one doesn't get its own ADR because the brief caps them at five.