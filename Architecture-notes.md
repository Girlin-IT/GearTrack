# Structure and data flow

## Files

- index.html: the page layout, including the checkout dialog, the search box and the category dropdown.
- css/main.css and css/components.css: the page styles and the styles for cards, badges and the status pill.
- js/app.js: everything the user sees and does. It builds the lists, handles clicks, validates the checkout form and shows messages.
- js/dataService.js: the only file that reads or writes localStorage. It holds the equipment and loan data and the functions that change it, such as saveLoan and returnLoan.

## Data

Data is stored in the browser's localStorage under two keys, defined in STORAGE_KEYS: geartrack_equipment and geartrack_loans. Each loan has a status of 'active' or 'returned'. Equipment has a status of 'available' or 'loaned'.

## How data flows

1. app.js asks dataService for the equipment and loans. These calls are async, so the interface does not depend on how the data is stored.
2. app.js filters the equipment using the category dropdown and the search box, then builds the Available Equipment cards with createElement and textContent.
3. app.js builds the Active Loans cards from loans with the status 'active'. It marks a loan overdue if its due date is before today.
4. When the user checks out an item, the dialog opens. app.js validates the form and calls saveLoan. dataService checks the data again, saves the loan and marks the equipment as loaned.
5. When the user clicks Mark Returned, app.js calls returnLoan. dataService sets the loan to 'returned' and the equipment to 'available'.
6. After either change, app.js reloads the data and redraws both lists.

## Rules

Only dataService.js touches localStorage. User text is only ever added to the page with textContent, never innerHTML (see ADR 001).

## Order of work

I built GT-103 first so the safe makeElement helper was ready for everything after it. Next, I built GT-104 and GT-101 to complete the loan return and checkout flow, and then added the category filter (GT-102), overdue checks (GT-105), and live search (GT-106) on top of those working lists.

## How I used AI in these ADRs

I used Claude to compare options for each decision and to draft the first structure of these ADRs. For every ADR I chose the option myself, checked the text against my final code, and rewrote anything that did not match. For example, my first draft of ADR 004 described category persistence wrongly, and I corrected it after checking the code. I tested each ticket in the browser myself.

# Architecture decisions

## ADR 001: Fix DOM-based XSS by building cards with createElement and textContent
Date: 30 Nov  2026
Status: Accepted
Ticket: GT-103

**Context**
The starter code built the equipment and loan cards by putting user data into template strings and setting innerHTML. I tested it by saving an equipment name of `<img src="x" onerror="alert(1)">`. The browser treated it as real HTML and ran it (broken image, alert popup). Anyone who can type into a name or email field could run code in every other user's browser.

**Decision**
Rebuild the cards with document.createElement and set the text with textContent. A small makeElement helper does this so the same three lines are not repeated for every element.

**Alternatives considered**
- A clean-up helper that swaps < and > for safe versions before the text goes into innerHTML. Rejected because I would have to remember to call it on every value, every time, and a missed one would bring the bug back silently.
- A sanitising library. Rejected because it adds a dependency to a small project that does not need one.

**Consequences**
- Safer by default: the browser never reads user text as HTML, and new features are protected as long as they use makeElement.
- The code is longer and a little harder to read than template strings.
- The bad text is still stored in localStorage and shown as plain words, so the fix is on the output side only. Validating input on the way in could be added later.

## ADR 002: Keep returned loans with a status of 'returned' instead of deleting them
Date: 7 Dec 2026
Status: Accepted
Ticket: GT-104

**Context**
GT-104 needs a Return action on each active loan. When a loan is returned, its card has to leave the Active Loans list and the equipment has to become available again. The starter code already gives every loan a status field that can be 'active' or 'returned', so I had to decide what happens to the loan record itself when the equipment comes back.

**Decision**
returnLoan(loanId) in dataService.js sets the loan's status to 'returned' and saves it, then sets the matching equipment back to 'available'. The loan record stays in storage. renderActiveLoans in app.js only shows loans whose status is 'active'. If the loan does not exist or is already returned, returnLoan does nothing and returns null, so the same loan cannot be returned twice. All of this happens in dataService.js, so app.js never touches localStorage.

**Alternatives considered**
- Delete the loan from storage when it is returned. This is simpler, but the history is lost. Later features such as usage stats or a CSV export would have no past loans to work from, and the starter code already had 'returned' as a status.
- Hide the card in app.js only, without saving anything. Rejected because the loan would come back on every page refresh and the equipment would still say loaned.

**Consequences**
- Loan history is kept, so features that need past loans can be added later without changing the data.
- The Active Loans list has to filter by status, which is an extra step in renderActiveLoans.
- localStorage slowly fills up with old loans, which matters little for a small app like this.
- There is no screen for viewing returned loans yet. They are stored but not shown.

## ADR 003: Build the checkout form with the native dialog element
Date: 8 Dec 2026
Status: Accepted
Ticket: GT-101

**Context**
GT-101 needs a modal form for Borrower Name, Borrower Email and Return Date. A modal has to cover the page, stop the user clicking behind it, close when they press Escape, and work with a keyboard and screen reader.

**Decision**
Use the native HTML dialog element and open it with showModal(). The form checks the name, email and return date before calling dataService.saveLoan, and shows errors in an element with role="alert" without closing the modal. The form has novalidate so the errors appear in my own error area, not the browser's popups. dataService.saveLoan also refuses equipment that doesn't exist or is already loaned, so the data layer doesn't rely on the form alone.

**Alternatives considered**
- A modal built from a div with a dark overlay, shown and hidden with JavaScript. Rejected because I would have to write the focus handling, the Escape key and the click-blocking myself, and it is easy to get one of them wrong.
- A modal library. Rejected because it adds a dependency for one form.

**Consequences**
- The browser handles focus, Escape and the backdrop, which helps keyboard and screen reader users.
- Less code to write and test.
- Styling the backdrop is more limited than with a custom overlay.
- The dialog element needs a reasonably modern browser, which is fine for an internal college tool.
- Checks happen in two places (the form and saveLoan), so there is a little repeated logic, but a bad loan cannot get into storage even if the form is bypassed.
- Loan ids are now made with crypto.randomUUID, which only works on localhost, 127.0.0.1 or https, so the app has to be run with Live Server and not opened another way.

## ADR 004: Build the category list from the equipment data
Date: 12 Dec 2026
Status: Accepted
Ticket: GT-102

**Context**
GT-102 needs a dropdown that filters the equipment list by category. The brief says the categories must come from the data and not be hardcoded in the HTML.

**Decision**
Read the categories from the equipment returned by dataService.getEquipment, remove duplicates, and build the dropdown options from them, with "All" first. Before the options are rebuilt, the currently selected category is read from the dropdown and put back afterwards, so the filter stays applied when the lists refresh after a checkout or return. If that category no longer exists, it goes back to "All".

**Alternatives considered**
- Write Cameras, Laptops and Accessories into index.html. Rejected because a new category in the data would never appear in the dropdown.
- Hide the non-matching cards with CSS instead of rebuilding the list. Rejected because the list is already rebuilt from the data on every refresh, so filtering there keeps one way of drawing cards.

**Consequences**
- A new category in the data shows up in the dropdown without any code change.
- The dropdown has to be rebuilt after the data changes.
- If nothing matches the chosen category, the list shows "No equipment found." instead of a blank panel.
- The selected category is lost on a page reload, because it is not saved in storage.

## ADR 005: Work out overdue loans by comparing date strings on every render
Date: 12 Dec 2026
Status: Accepted
Ticket: GT-105

**Context**
GT-105 needs active loans that are past their return date to be highlighted, with a summary pill at the top of the Active Loans panel showing how many are overdue. Loan due dates are stored as text in the form YYYY-MM-DD.

**Decision**
An isOverdue helper checks dueDate < getTodayString(), comparing the two dates as text. A loan due today is equal to today, not earlier, so it is not overdue. getTodayString uses the local date. renderActiveLoans counts the overdue loans each time it runs, adds the overdue class and an "Overdue" text badge to those cards, and updates the pill, which has role="status". Because checkout and return both call renderActiveLoans, the pill and the highlighting update after each one.

**Alternatives considered**
- Turn both dates into Date objects and compare them. Rejected because a date written as YYYY-MM-DD is read as UTC, which can make it a day out against the local date, and the text comparison gives the right order for this format.
- Show overdue loans with colour only. Rejected because people who cannot see the colour difference would miss the warning, so the card also says "Overdue" in words.
- Save an "overdue" flag on the loan in storage. Rejected because it would go out of date as days pass, whereas working it out on each render is always correct.

**Consequences**
- The check is correct whenever the list is drawn, with nothing extra to keep in sync.
- The comparison only works while dates stay in YYYY-MM-DD format, so a change of format would break it.
- It depends on the date on the user's computer, so a wrong device clock gives wrong results.
- The highlight and the pill come from the same count, so they cannot disagree.
- The pill updates before the "No active loans." check, so it also shows "No overdue loans" when every loan has been returned.