# Technician commission — implementation and tests

Status: implemented **locally**, on `features/technician-commission` in backend, mobile and admin. Not deployed or merged. Use the local API/dashboard and the current development mobile bundle for joint testing; the existing hosted APK does not contain this feature.

## Agreed rules

- INTECH starts at **25% of the labour/service amount only**.
- Parts, gas/products and travel are outside the commission base.
- All company SAV requests are excluded, including the completed-repair count used for automatic tiers.
- Automatic reductions are configurable. No business thresholds were invented: the initial tier list is empty.
- Admin may set a manual percentage for one technician profile, including 0%. Manual stays active until admin selects automatic again.
- Returning to automatic uses the current configured tiers and completed non-SAV repair count.
- A repair saves its percentage, mode, labour amount, fee and net amount at completion. Later setting changes do not rewrite it.
- No retroactive deductions from historical repairs or historical revenue.
- A missing labour amount is marked **pending breakdown**. The system does not guess labour from the total or deduct a percentage from parts/travel.
- Free repair-guarantee jobs record zero revenue/commission even if a stale price is present.

Example: 3,000 DA labour + 1,500 DA parts + 500 DA travel = 5,000 DA total. INTECH's share is **750 DA**, leaving **4,250 DA** for the technician. This remaining amount includes the parts/travel amounts; it is not profit after the technician's own expenses. This feature records the amounts; it does not initiate a bank transfer or collect cash.

## Where to find it

1. **Techniciens → row actions → Gérer la commission**: select automatic or manual, save a custom rate, see the current count/rate and the last saved commission breakdowns.
2. **Réglages → Commissions**: configure the default and reduction tiers. Until Islem supplies the real thresholds, leave the tiers empty.
3. Mobile: the existing pricing screens now send the labour amount separately, both online and in queued pricing operations. The rejected-price edit sheets also collect it separately.
4. Mobile profit screens show an estimate; successful completion uses the server's saved net earnings. An offline queued completion does not announce unconfirmed income.
5. **Mes revenus** shows saved deductions and net earnings. A missing-breakdown note is shown when an old client supplied only a total.

## Database and local setup

Applied locally: `2026_12_19_010000_create_technician_commissions`.

Adds policy/settings tables, immutable per-repair commission records, before/after configuration audit records and nullable labour fields for home/AC requests. Workshop labour stays in its existing pricing details.

The existing local SQLite database was backed up privately before migration. No local users, requests or past revenue were reset. A local API test saved a temporary 12.5% manual rate on technician #10 and restored its original automatic mode/rate afterward. Two configuration-audit events from that test are expected.

Do not run a hosted migration or publish this feature until the joint test is approved. No new native dependency was added. Development clients can refresh the bundle; standalone APKs need rebuilding after the approved backend/admin release.

## Automated verification

- Final backend suite: **415 tests, 2,332 assertions passed**.
- Final mobile suite: **119 suites / 500 tests passed**; TypeScript passed. The existing calendar test passed with a 30-second test-runner allowance for cold rendering; no calendar application logic was changed.
- Dashboard: **30 tests passed**, production build and TypeScript passed.
- Local API: default 25%, manual 12.5% save and original automatic mode restoration passed. Local logout passed.
- The last 60 focused backend tests passed revised-price, free-guarantee, pricing and completion checks. Mobile revised-price sheet tests confirmed disabled submission for invalid/missing labour and separate callback values, including zero.

Covered: default 25%; empty tiers; manual zero/custom rate; return to automatic; tier validation; stale-setting conflict; unauthorized access; SAV exclusion; missing labour; immutable snapshots; retry-safe completion; rollback; rounding; AC net earnings; workshop net earnings; revised labour preserving parts; free guarantee safety; mobile net display and revised-price field validation.

## Your joint test — still pending

- [ ] Open the local technician drawer. Confirm the current rate is 25% in automatic mode when there are no tiers.
- [ ] Set a manual rate of 10%, close/reopen the drawer and confirm it stayed saved. Test 0% too. Return to automatic afterward.
- [ ] Complete a **new ordinary** repair with a 5,000 DA total and 3,000 DA labour. At 25%, expect 750 DA commission and 4,250 DA net. Confirm the home earnings, Mes revenus and admin drawer agree.
- [ ] Change that technician's rate after completion. Reopen the completed repair: its recorded rate and amounts must stay unchanged.
- [ ] Complete a company SAV repair. No commission is taken and the automatic non-SAV repair count must not increase.
- [ ] On the test database only, configure a temporary threshold just above a technician's current count. Complete enough ordinary repairs to cross it. The lower rate starts with the next repair after the threshold has been reached. Remove the temporary tier afterward.
- [ ] Confirm manual mode ignores automatic tier changes, then switch back and check the current automatic rate is used.
- [ ] Reject and revise a price in home, AC and workshop flows. The sheet must require a valid labour amount between 0 and the revised total. Parts/travel must remain outside the percentage; workshop parts/gas details must remain saved.
- [ ] Lose internet after pricing, close/reopen, reconnect and complete. Confirm labour survives syncing and there is one commission/revenue booking after a retry or double tap.
- [ ] Check an older total-only price: it should show pending breakdown, not an invented deduction. Old completed repairs and earlier revenue must stay unchanged.
- [ ] Check keyboard, scrolling, small-screen layout, manual/automatic labels, disabled/save/loading/error states and French/Arabic earnings text.
- [ ] Test simultaneous completions and a concurrent admin rate change on MySQL before hosting this financial feature. SQLite tests do not prove MySQL concurrency behavior.

Real-phone acceptance and rendered drawer/keyboard checks remain pending; automated tests are not a substitute for those checks.
