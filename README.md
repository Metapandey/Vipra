# Vipra

Vipra is a React Native ceremony planner for Android, iOS and the web.
Try a family puja, a housewarming, a wedding or a consultation. Pick a day,
a time and a preferred language, then edit or cancel the plan under Bookings.

<p>
  <img src="docs/home.png" width="310" alt="Vipra ceremony list and consultation shortcut">
  <img src="docs/planner.png" width="310" alt="Choosing a day, time and preferred language for Griha Pravesh">
</p>

## Run locally

Use Node.js 24.14+ and npm. Install from the lockfile and start the web preview.

```sh
npm ci --ignore-scripts
npm run web
```

For a compatible Android emulator or iOS simulator, use `npm run android` or
`npm run ios` with a matching Expo client. The local server listens on localhost.
iOS simulation requires macOS. No cloud build or account is needed for the web preview.

## Try the demo

1. Choose Kannada in Profile. This sets the language requested for new consultations and ceremonies. The interface stays in English.
2. Pick Griha Pravesh and save a morning slot.
3. Try another ceremony in the same slot. Vipra checks for conflicts before saving.
4. Reschedule from Bookings, then try cancelling. Reset the session in Profile to clear every plan.

The next seven days and four daily time slots are examples in the device's local
time. They do not represent a priest's availability or auspicious dates.
A full reload clears the session. The demo does not collect contact details,
create accounts, contact providers, send reminders or process payments.

## Architecture

```mermaid
flowchart LR
  A[Explore] --> B[Choose day and time]
  P[Guest preferences] --> B
  B --> C{Valid and available?}
  C -->|No| B
  C -->|Yes| D[In-memory bookings]
  D -->|Reschedule| B
  D --> E[Confirm cancellation]
  E --> D
```

- [App.tsx](App.tsx) renders the screens and owns session state.
- [src/plan.ts](src/plan.ts) defines the catalogue, local calendar and scheduling rules.
- [Image](Image) contains the original Vipra logo and illustrations.
- [tests](tests) covers scheduling and the exported web app.

## Checks

```sh
npm run typecheck
npm test
npm audit
npx expo install --check
npm run export
npx playwright install chromium --only-shell
npm run test:browser
```

The browser suite needs Python 3 on the path as `python`. It serves only
`dist/` on 127.0.0.1, tests three widths and rejects external page requests.
The export produces JavaScript and Hermes bundles. Device testing and signed
distribution builds are separate release steps.

## Maintenance

Expo SDK 58 manages the native projects. The repository excludes generated
Android and iOS directories, build output, signing files and local secrets.
The previous Firebase and social login setup has been retired for this guest demo.
Review the `minimatch` override when updating Expo's fingerprint tooling and
check `npx @expo/fingerprint fingerprint:generate` before removing it.
