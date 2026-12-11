# Contact form

`book.html` POSTs to `/api/contact` with these fields:
name, email, company, goal, message.

Options:

1. Point the form at Cal.com (GET redirect) — zero backend.
2. Point at Formspree / Basin / a Worker — change `action` in book.html.
3. Keep `/api/contact` and implement any server you like.
