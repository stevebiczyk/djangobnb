# Django BnB · Web application

A Next.js rental marketplace demo backed by the [Django REST and Channels service](https://github.com/stevebiczyk/djangobnb_backend). Browse 20 example homes, compare prices, save favorites, message a host, book a stay or manage a listing. Demo reservations do not collect payment.

## Run locally

Start the [API and demo catalogue](https://github.com/stevebiczyk/djangobnb_backend#start-a-new-demo) first. From this checkout use Node 26.15.1 and npm 11.14.1 with PowerShell 7. The build needs access to Google Fonts. Use the same API hostname when building and serving.

```powershell
$env:NEXT_PUBLIC_API_HOST = "http://127.0.0.1:8000"
$env:WEB_ORIGIN = "http://127.0.0.1:3000"
$env:BNB_ALLOW_HTTP = "1"
npm ci
npm run lint
npm run build
npm run typecheck
npm run start -- --hostname 127.0.0.1 --port 3000
```

Visit [the local site](http://127.0.0.1:3000). Use `npm run dev -- --hostname 127.0.0.1` instead of the build and start commands while editing. The HTTP override is strictly for loopback testing. Both services need the same hostname for session cookies and chat.

## Try the guest and host journeys

1. Search for Newquay. Select Driftwood Deck, four guests and two available nights. The seeded nightly price of $120 plus the 10% service fee gives a $264 total. Sign in as `guest1@demo.example.test` using the password supplied at initial seeding.
2. Save a home, contact the host and confirm a demo stay. Check the reference in My trips. In a separate browser profile sign in as `host1@demo.example.test` and check Hosting and Inbox. Cancel before the local check-in day and verify that the dates reopen.
3. Create a draft under List a home. Add photos and amenities, publish it, block or release dates and archive it when finished. Independently added listings survive fixture imports.
4. The optional example data includes past stays for review testing. Only completed bookings qualify. A host can report a review for moderation.

## Design and accessibility

Search, price, amenities, dates and guest count travel in the URL. The API calculates the final quote and enforces availability. The same-origin proxy keeps access and refresh tokens in HTTP-only cookies. Desktop navigation and the compact account menu reach the same guest and host tools.

Use Tab to reach the calendar, horizontal arrows for days and vertical arrows for weeks. Enter selects a date. The calendar skips unavailable dates. A live status announces the total and the booking button references the visible price. Escape closes the account dialog and restores focus.

On 20 December 2026, testing on Windows with Chrome and Narrator verified the property name, save toggle, checkout state, two-night total and login dialog. The checkout label had previously changed back to check-in. A separate regression test checks focus, the selected label and the quote. Chrome touch emulation, forced colors and automated axe scans supplement the desktop listening test. Physical iOS and Android devices, NVDA and independent usability trials remain open. These checks do not certify WCAG conformance.

The lake background uses Unsplash image 1470770841072-f978cf4d019e. See the [photo credits](https://github.com/stevebiczyk/djangobnb_backend/blob/main/property/demo/CREDITS.md) for the illustrative catalogue.

## Verification

CI runs the locked build, lint and type checks. Browser tests write demo data. Use the [single-property baseline](https://github.com/stevebiczyk/djangobnb_backend/blob/main/BASELINE.md) for account and recovery checks or the [isolated HTTPS rehearsal](https://github.com/stevebiczyk/djangobnb_backend/blob/main/release/README.md) for the complete system. Use fresh data for repeatable journeys.

| Suite | Coverage |
| --- | --- |
| baseline.spec.cjs | Authentication, account recovery, permissions and basic reservations |
| catalogue.spec.cjs | Image loading, search and publishing a 21st listing |
| journeys.spec.cjs | Guest booking, host editing, cancellation, filters and responsive layouts |
| feedback.spec.cjs | Chat reconnection, completed stays, reports and moderation |
| accessibility.spec.cjs | Keyboard, focus, accessible descriptions, reflow and axe checks |
| recovery.spec.cjs | Restored service and data checks |

Public hosting and payments require separate release work. Use the release runbook before deploying.
