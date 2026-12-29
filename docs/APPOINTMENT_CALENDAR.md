# Appointment calendar — test checklist

Status: implemented locally on `features/appointment-calendar` in backend, mobile and admin. Awaiting joint acceptance. No hosted deployment or merge. The local calendar migration has already been applied to SQLite, after a database backup.

## What changed

- Client calendars check each date and time window against the matching ordinary technician pool, working hours, days off and existing appointments. A fully unavailable day is gray; a full slot cannot be chosen. The backend checks again at submission.
- Admin: **Techniciens → row actions → Calendrier et indisponibilités**. Set weekly hours, add date ranges for absences, and see upcoming reserved/confirmed windows. All times use Africa/Algiers.
- One visit per technician per existing window: 09–10, 10–12, 12–15, 15–18, 18–20, 20–21. A slot must fit entirely inside working hours. Overnight shifts and custom visit durations are outside this first version.
- Recognized registration hours initialize the calendar. Otherwise the starting range is 09–21 every day. Admin must review actual working days; no weekend closure is assumed.
- A submitted ordinary request with preferred dates internally holds one technician/window, without setting the actual request technician or sending a new assignment notification. With two preferences, the server reserves one available choice. Existing assignment rules still apply.
- Holds move with assignment/time changes and are released on cancellation, completion, offer rejection or unassignment. An unsuccessful move leaves the old booking intact. Old dated assigned jobs still count; unknown dates are not invented for legacy jobs.
- Admin cannot close working hours or add an absence across an existing booking without moving/reassigning it first. Revision checks prevent stale calendar overwrites.
- If another client takes a selected slot before submission, the mobile app asks the client to choose a new date. Network failure keeps availability unknown, disables Continue and offers Retry.
- Company SAV/company AC keep their existing scheduling. Repair-guarantee claims keep their original-technician/urgent handling. This is not automatic company assignment.

## Checked automatically

- Backend: 426 tests, 2,383 assertions passed, including 11 new calendar tests. Checked pools, geography, full day/slot, adjacent/legacy overlaps, alternate preferences, release, reassignment, blocked schedule edits, permissions, revisions, invalid time changes and request/file rollback.
- Mobile: 120 suites / 504 tests passed; TypeScript passed. Calendar tests cover stale month responses, retry after network failure, company exclusions and the ordinary request flow. Runner uses a 30-second test allowance for existing cold renders; app timing is unchanged.
- Admin: build and TypeScript passed; 33 tests passed. A real local headless-browser test opened the drawer, saved then removed a temporary absence, verified desktop/390px layouts, and closed it with Escape. Original absence dates and working-hour values were retained; test saves advance the local revision/source metadata.
- Screenshots are saved in the workspace under `artifacts/appointment-calendar/`.
- Direct phone check: wireless Samsung opened the current development bundle after a cold load/reopen. Client mode and calendar screen opened without a crash. Opening that screen directly with an incomplete request correctly left Continue disabled and showed Retry. This is NOT a completed real-client booking test. USB phone is unauthorized and was left alone.

## Test together later

Use the local API/dashboard and development app for these tests. A previously built APK and the hosted dashboard do not yet contain this feature.

1. **Working hours:** pick an ordinary eligible technician who matches the appliance and service type. Company-linked profiles do not fill ordinary capacity. In their calendar, set e.g. 09–12 on a test day. Make a normal request through all client steps; only 09–10 and 10–12 should be offered for that technician, unless another matching technician covers later slots.
2. **Day off:** put every matching technician off on one future date. Reopen the client date step; that day must be gray. Removing the absences should restore availability after re-entry/retry.
3. **Full slot/day:** use disposable requests to fill all matching technicians for one slot. It becomes unavailable. Fill all six windows and the whole day becomes gray. Do not expect a day to close while another eligible matching technician is still free.
4. **Cancellation:** cancel a disposable booked request, reopen the calendar and check the opening returns. Repeat with completion, rejection and reassignment.
5. **Two clients:** select the last free slot on both phones, then submit one followed by the other. The second must return to date selection with an explanation, without leaving an extra request or photos on the server.
6. **Normal assignment:** manually assign an INTECH guaranteed-service request and have the technician accept. Check its held window becomes confirmed and cannot overlap another appointment. No actual assignment should occur merely from choosing/submitting a date.
7. **Both calendars:** repeat normal home and individual AC request creation; confirm selected dates in the dashboard. Home still allows two preferences; AC one. Company SAV/company AC and repair-guarantee urgent assignment should retain their current flow.
8. **Connection/foreground:** lose the network on the date step, retry after reconnecting, change months quickly, leave/return to the step, and check stale results cannot enable a wrong date. A new appointment cannot be promised while offline.
9. **Phone/Arabic/keyboard:** review disabled states, screen reader labels, Arabic copy and calendar/button spacing on both devices. The USB phone still needs the user's normal debugging authorization.
10. **Before hosting:** run concurrent last-slot and schedule-edit tests against isolated MySQL, not only SQLite. Check real working hours/geographic coverage and legacy dated jobs. Unique slot rows and transactions are implemented, but a concurrent MySQL load test has not been completed.

## Practical limits

Future working hours are used instead of the technician's online switch or current active-job count. Current assignment checks remain separate. A booking is a capacity hold, not a customer promise that a named technician accepted. Requests without a usable legacy date are not retrospectively booked. No live tracking/travel buffer or repair duration prediction is added. A fully populated end-to-end two-phone booking remains pending.

## Local migration command if using a different checkout/database

From `C:\Users\HP\Desktop\Islem\intech-backend` in PowerShell:

```powershell
& 'C:\Users\HP\Documents\New project\tools\php-8.4\php.exe' artisan migrate
```

No native dependency was added. The current development build uses Metro; a distributed standalone APK needs a new JavaScript release/build after approval. Deploy backend migration/API before publishing the matching mobile calendar.
