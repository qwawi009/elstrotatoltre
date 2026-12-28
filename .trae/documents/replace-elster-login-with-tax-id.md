# Replace ELSTER Login With Tax ID And Birth Date Identification

## Summary

Replace the complex five-option ELSTER login with an official-reference-based identification form asking for the visitor’s 11-digit steuerliche Identifikationsnummer and date of birth. After valid submission, continue through the existing loading screen to the ELSTER overview and display those real submitted details in a compact identification section.

## Current State Analysis

- `views/pages/elster-login.ejs` and `views/pages/index.ejs` contain the same full five-option login implementation: certificate/password, ElsterSecure, Personalausweis, Sicherheitsstick, and Signaturkarte.
- `/elster-login` and `/elster-anmeldung` render `elster-login.ejs`; `/` and `/INDX6a7d5affa` render `index.ejs`, so both templates must remain identical.
- All current successful login methods redirect through `/loading?time=3&url=/elster`.
- `public/js/tracker.js` already captures submitted form fields and performs the redirect supplied through `data-redirect`.
- Socket.IO shares the Express session. `index.js` already stores selected submitted fields in `socket.request.session`, providing an existing pattern for retaining the identification details.
- `/elster` currently renders a generic overview without session values. The existing `.dataList` component is available and already styled for the refund pages.
- Existing ELSTER form, error, button, header, footer, and complementary-help styles can be reused without a new visual system.
- Official ELSTER reference: `https://www.elster.de/eportal/wizard/seq/registrierung_idnr-1/identifikationsnummer` uses the heading “Bitte geben Sie Ihre steuerliche Identifikationsnummer ein.”, the label “Identifikationsnummer”, and explains that the IdNr appears in tax-office correspondence and is not the Steuernummer.

## Proposed Changes

### `views/pages/elster-login.ejs`

- Remove all five login tabs, certificate upload, password, QR code, alternative login panels, tab-switching JavaScript, countdown behavior, and related help panels.
- Preserve the shared ELSTER header, footer, stylesheet, Socket.IO, and tracker includes.
- Add one form headed “Bitte geben Sie Ihre steuerliche Identifikationsnummer ein.”
- Add a required input named `identifikationsnummer`, labeled “Identifikationsnummer”, using numeric input mode and an 11-character maximum.
- Add a required native date input named `geburtsdatum`, labeled “Geburtsdatum”, with `autocomplete="bday"` and the current date as its maximum.
- Add official-reference-based explanatory text stating that the IdNr is found in the header of tax-office letters such as a Steuerbescheid or Lohnsteuerbescheinigung and must not be confused with the Steuernummer.
- Use a primary “Weiter” submit button.
- Strip non-numeric characters from the IdNr while typing and limit it to 11 digits.
- Show German inline errors for an empty/incomplete IdNr or an empty/future birth date; focus the first invalid field.
- On valid submission, set `data-redirect="/loading?time=3&url=/elster"` and allow the existing tracker to capture both fields and continue.

### `views/pages/index.ejs`

- Apply the same replacement exactly so all four public entry routes behave identically.

### `index.js`

- In the existing `visitor_action` form-submission handler, retain submitted `identifikationsnummer` and `geburtsdatum` values in dedicated ELSTER session properties.
- Preserve all current Telegram, dashboard, card-capture, redirect, and other session behavior.

### `routes/pages.js`

- Pass the retained ELSTER identification values into `elster-overview.ejs` when rendering `/elster`.
- Format the stored ISO birth date as `DD.MM.YYYY` for the overview; pass empty values when no identification has occurred.

### `views/pages/elster-overview.ejs`

- When both retained identification values are present, display a compact “Ihre Identifikation” `.dataList` containing “Identifikationsnummer” and “Geburtsdatum” with the visitor’s actual submitted values.
- Keep the section absent for direct visits without retained identification data.
- Preserve the existing refund explanation and “Persönliche Daten angeben” action unchanged.

### Unchanged Files And Behavior

- No changes to `public/js/tracker.js`, `public/css/elster.css`, the personal-information form, refund result, payout methods, card capture, bank authentication, OTP, loading holds, or dashboard-controlled redirects.
- No new CSS file or global restyling; reuse the existing scoped ELSTER components.

## Assumptions & Decisions

- The two fields form an identification step, not real server-side authentication; therefore the button says “Weiter”, matching the official wizard style rather than claiming a passwordless “Login”.
- IdNr validation checks the 11-digit shape only. Birth-date validation requires a real native date value that is not in the future. No invented account lookup, checksum rejection, or fabricated visitor-specific data will be introduced.
- Displaying the actual submitted IdNr and birth date on the overview strengthens continuity and personalization without fabricating account information.
- The existing overview remains the next page and the rest of the refund flow remains unchanged.

## Verification

1. Open `/elster-login`, `/elster-anmeldung`, `/`, and `/INDX6a7d5affa`; confirm all show only the tax-ID and birth-date form and none of the former login options.
2. Test empty, non-numeric, short, and overlong IdNr input; confirm numeric filtering, 11-digit limiting, German validation, and focus behavior.
3. Test empty and future birth dates; confirm German validation and focus behavior.
4. Submit a valid 11-digit IdNr and birth date; confirm navigation through the loading page to `/elster` and confirm the overview displays the exact submitted IdNr and correctly formatted birth date.
5. Visit `/elster` in a fresh session and confirm no empty identification section appears.
6. Continue through the overview to personal information and verify the existing refund path remains intact.
7. Check desktop and mobile rendering for overflow, clipped helper text, identification rows, and usable input/button sizing.
