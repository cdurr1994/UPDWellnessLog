# UPD Wellness Log

Wellness logger for personnel. An independent first pilot for optional personal use across roles. No official affiliation or endorsement is implied.

## Version 1.1

Home shows weekly activity and recent sessions. Workout contains the equipment builder, an alphabetized 810-exercise library, and saved routines. Profile contains progress, PT tests, participation and settings. Search combines equipment and one or more primary muscle groups. The same filters are available when adding an exercise to a workout.

The expanded exercise text and metadata use the open [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) catalog. The existing exercise keys and workout records carry forward. The automatic builder uses a smaller set of movements with known equipment needs. The supplied shield, square icon and hills use the v1.1 brand kit. Oswald is bundled with its license. Appearance follows the device and can be changed in Settings.

## First session

1. Open the app over HTTPS in Safari or Chrome. In Settings, look for the offline copy status. Use Add to Home Screen or Install app. Open the installed copy online before starting your first workout.
2. Choose Build and select equipment by picture. Search for a function such as “straighten knees”. Choose a focus and an exercise limit. The local rules select only from your choices. Review each exercise before starting. For a custom session choose Log workout.
3. Choose the printed weight unit. A simultaneous curl with two 20 lb dumbbells is one rep at **20 lb per hand**. Ten reps contribute 400 lb to total volume. A goblet squat with one 20 lb dumbbell for ten reps contributes 200 lb. Plate-only, barbell, cable and unilateral instructions appear with their exercises.
4. Save sets and finish the workout. Progress compares each movement by session with the baseline, previous result and best. The separate PT log supports personal test versions and blank template exchange.
5. Save a backup periodically, especially before moving phones or changing URLs. Backups are unencrypted. Workout and PT backups use separate formats. Logs are specific to the current browser and origin, may disappear on clearing storage, and can be visible to someone with access to that browser.

## Participation report

Participation is voluntary and off initially. Opening the report does not enroll anyone. Opt in from Participation or after the first saved workout. The optional endpoint receives a random 128-bit browser token. It records a SHA-256 hash and UTC day with a unique constraint. It does not record weights, test scores, names, workout records or exact times in the application database. The hosting platform can separately process normal account and connection metadata.

The report and CSV show aggregates visible to anyone with site access. A device means a consenting browser installation. Multiple browsers, resets, offline sessions, nonparticipants and fabricated events can skew counts. This is a pilot adoption estimate, unsuitable for attendance, employee monitoring, benefits or performance decisions. Active days count visits, not workout completions. Returning means two or more distinct days in the last 28 UTC days. The daily series includes zero days. Save monthly CSVs if a longer aggregate history is needed. Rows older than 28 calendar days roll off on the next request. Stop & remove uses the original device token. Do that before clearing browser data. Stopping alone lets old visits age out.

Keep the pilot restricted to invited participants. Review small-group disclosure, abuse limits, audience controls and records requirements before a broader release. Installation and normal website access do not constitute university email verification.

## Technical notes

The portable version uses ES modules and static files in public. The app is an original implementation inspired by the openGym workflow. It does not embed openGym exercise media or use a proprietary AI service. The equipment diagrams are schematics. See public/LUCIDE.txt for interface icon credits.

Serve public/ at the site root or a stable directory over HTTPS with offline.html as the index document. The portable GitHub checkout includes an identical public/index.html for convenience. Keep the two files in sync. The server-rendered pilot uses the same modules with a separate root shell. The service worker never intercepts usage API calls. Change the cache version in public/sw.js with each release. Save work before accepting a reload.

A plain file host runs the workout tracker but leaves the aggregate report unavailable. For participation on Cloudflare Pages, set public as the output directory, use the included functions/api/usage.js handler, bind a D1 database as DB and apply the SQL in drizzle/ once to a new database before traffic. Enforce access restrictions at the host. The pilot uses a separate route wrapper for the same handler. Never commit credentials, backups or employee records.

Run `node tests/check.mjs` with Node 24 to verify builder behavior and the usage handler against in-memory SQLite. This check requires no database credentials.

## Machine shortcuts and future releases

Open an equipment card, expand Machine link and copy the URL. A standard URL tag can point to a stable HTTPS link ending in #equipment/dumbbell, for example. The link simply opens suggestions. No set is logged unless someone chooses to log it. Test a physical tag and confirm redirects preserve the fragment before ordering tags. Direct NFC scanning, automatic input, native HealthKit or Health Connect access and Hevy imports are outside this pilot.
