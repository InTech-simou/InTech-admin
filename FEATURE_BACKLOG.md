# INTECH feature work still to do

## Open test fixes (3 December 2026)

- **Company and technician link design:** Revisit the visual design of the technician-to-company and company-to-technician dashboard views later. Keep their current behavior and data direction while working on technician creation.

- **SAV request GPS position:** A location chosen in the client request flow appears to open a map search for the place name instead of its exact coordinates. Verify what latitude/longitude the app sends, what the backend saves, and what the dashboard and technician map links use. Keep the address label for display, but navigate using the saved coordinates. Test with a new request from a phone.

## Next implementation slice

- **Admin audit log:** Record who performed important dashboard actions, when, and what changed. Start with technician creation and company link/unlink actions, then cover request verification, assignment, status changes, and company convention changes. Store the actor ID, action, target ID, timestamp, and safe before/after values; show the history to authorized INTECH admins. Never record passwords, OTP codes, or access tokens.

- **Technician creation check (6 December 2026):** Dashboard domain/device selection, map location, and mobile device-group “Select all” were tested by the user and reported working. The company-link visual design remains deferred above.

- **Company SAV repair workflow:** After technician acceptance, let the technician open the SAV job, record the actual device model and serial number (with a nameplate photo), then progress through diagnosis, repair and completion. Keep this separate from the client's payable repair flow: company SAV coverage does not automatically create ownership, a retail product warranty, or a client charge. Start with device identification and a persisted job status, then test it on both phones and the dashboard before expanding the flow.

- **Company SAV request flow:** A client scans a company QR, sees that company's logo and device choices only in its guarantee claim flow, and submits a request. INTECH calls to verify the request before assigning a company technician. The request must save `sav_company_id`, so company repair totals and later billing use real records.
- **Company dashboard and billing:** Provide a company-scoped account with its own requests, repair statistics, and INTECH invoices. Do not expose other companies or INTECH-wide data.
- **INTECH guarantee booking dates:** When a client requests INTECH guarantee service, show availability only for days with an eligible technician slot. Grey out fully booked days and make them unselectable. Recheck capacity on the server at submission time to prevent double booking.
- **Technician commission:** Start from a 25% INTECH share, with a lower share after a technician completes more repairs. Agree on the repair-count periods, thresholds, eligible request types, refunds, and when a repair counts as completed. Store the applied rate and calculation on each settled repair so later rule changes do not rewrite history; show the calculation in technician payouts and admin reports.
- **Company out-of-warranty referrals (Beko pilot):** Add a separate convention service for devices whose manufacturer warranty has ended. A company user with company-scoped dashboard access creates a referral from the client's phone/name and device details, then sends a one-time claim link. After sign-up or sign-in, the client sees the pending request in INTECH, confirms the details and location, and can follow its progress. INTECH verifies and assigns the request under the agreed referral rules. Keep these referrals separate from covered company-shop SAV requests, with explicit payer, spare-parts source, commission and billing rules.
