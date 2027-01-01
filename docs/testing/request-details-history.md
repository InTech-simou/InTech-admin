# Request timeline check

The request drawer previously looked for `status_history`, but Laravel sends `status_histories`. It now reads the real relation first and retains compatibility with old response names.

- Passed: 2 helper tests, production build.
- Passed in local browser: DOM-000017 shows request creation, assignment, journey, arrival, diagnostic, client approval and waiting for final-price approval with their dates.
- Passed in the same drawer: both offline-synced charge photos loaded at 480×320 with correct descriptions/amounts.
- Pending: AC/workshop timelines with real jobs, empty-history fallback by visual check and hosted deployment.

Manual retest: Demandes → search DOM-000017 → actions → Voir les détails et le statut → Historique du dossier. Compare the steps with those performed on the phones. Missing steps must not be shown as completed.

No migration or mobile rebuild is needed for this dashboard-only fix. PR remains unmerged until approval.
