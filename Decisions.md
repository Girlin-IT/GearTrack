# Decisions log

## 001 - (title of the decision)
Date:
Ticket(s):

Context: what was the situation or problem?
Decision: what did I pick?
Alternatives I considered: what else could I have done?
Why this one: my actual reasoning
Consequences: what does this make easier or harder later?

## 001 - Fix XSS by building cards with createElement and textContent
Date: 30 Nov 2026
Ticket(s): GT-103

Context: The starter code built the equipment and loan cards by putting
user data into template strings and setting innerHTML. I tested it by
saving an equipment name of <img src="x" onerror="alert(1)"> and the
browser ran it as real code (broken image, alert popup). Anyone who can
type into a name or email field could do this to everyone else who loads
the page.

Decision: Rebuild the cards with document.createElement and set the text
with textContent, using a small makeElement helper will prevent me from  repeating the same lines.

Alternatives I considered:
- A clean-up helper that swaps < and > for safe versions before the text
  goes into innerHTML.
- A sanitising library.

Why this one: With a clean-up helper I would have to remember to call it
on every single value, every time. If I missed one, the hole is back and
nothing would warn me. With textContent the browser never reads the text
as HTML, so it is safe by default. A library would add a dependency to a
small project that doesn't need one.

Consequences: new features can't accidentally reintroduce the bug as long as they use makeElement. The code is longer and a bit harder
to read than the template strings. The bad text is still stored in localStorage and shown as plain words.
