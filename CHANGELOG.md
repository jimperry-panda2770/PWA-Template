# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

## [1.5.2] - 2027-01-01

### Fixed
- `npm run check:standards` found a script only when its address was in double quotation marks. Timeline Mileage leaves them out, so the back button, voting, the picture in Feedback and the message while saving were called missing. Every way of writing it now counts, and a script inside a comment doesn't.

To bring this to an existing app: copy the newer `scripts/check-standards.js`. The shared kit is still 2.3.1.

### Saved data
- No change.

## [1.5.1] - 2027-01-01

### Fixed
- Shared kit **2.3.1**: the title of a walkthrough and the buttons beside it share one line, at every text size. A long title gets smaller, to 12 pixels at the least, which only happens on the smallest phones with wide letters.

### Added
- `npm run check:standards` points out a walkthrough title of more than 15 letters.

### Changed
- The walkthrough standard says that the title and buttons share one line, and that read aloud is there.

To bring this to an existing app: take this kit instead of 2.3.0, with the newer `scripts/standards.json` and `scripts/check-standards.js`.

### Saved data
- No change.

## [1.5.0] - 2027-01-01

### Added
- Shared kit **2.3.0**: `Kit.walk()` shows a walkthrough or guide one step at a time. Back, the count and Next stay where they are, with an X, Feedback and read aloud at the top. Sections and "See all on one page" show when there are enough steps. See `docs/kit.md`.
- `APP.above`, for a game whose buttons at the bottom aren't fixed there.

### Changed
- Short messages, and "Press back again to leave", sit above whatever is fixed at the bottom of the screen. Apps don't need their own style for it.
- The starter app's **Show me around** uses the new walkthrough.

To bring this to an existing app: copy every kit file with `scripts/kit-versions.json`, and raise the app's version. Nothing else has to change, and the app's own walkthrough keeps working. Then, as the app's next improvement, move its walkthrough to `Kit.walk()`, take out its own rule for `#ktoast` and `#backnote`, and answer `walkthrough` and `messages` in `scripts/standards-here.json`. An app whose picture test lists the kit's buttons needs `walkstep` and `walkall` added to that list. A walkthrough where people learn by tapping or swiping stays as it is.

### Saved data
- No change.

## [1.4.0] - 2027-01-01

### Added
- `scripts/standards.json`: one dated list of what every app needs. `scripts/standards-here.json` has the app's answers.
- `npm run check:standards` says what an app doesn't have yet, and when a **yes** isn't shown by the code. It is part of `npm run checks` and the workflow. It warns, and never stops a merge because a standard is missing.
- `docs/standards.md`.

### Changed
- A newer shared kit shows as a yellow warning on a pull request. Before, it was one quiet line in the log.
- The `start-change`, `prepare-release`, `new-app` and `update-from-template` skills look at the standards.
- The pull request form asks about them.

To bring this to an existing app: copy `scripts/standards.json` and `scripts/check-standards.js`, take over the changes in `scripts/project.js`, `scripts/check-kit.js`, the workflow and the skills, add the command to `package.json`, and answer each standard. People download nothing new, so the app's version doesn't change.

### Saved data
- No change.

## [1.3.4] - 2026-12-31

### Added
- `npm run check:setup` reads a repository's settings on GitHub and lists what is missing. It never changes one.
- `optional/page`: a small check and workflow for a page that isn't an app.

### Changed
- `.github/rulesets/protect-main.json` waits for **All checks**, so one import is enough.
- Getting started, and the `new-app` skill, set up the rules and security before any app work. The skill stops when something is missing.

### Saved data
- No change.

## [1.3.3] - 2026-12-31

### Changed
- **Shared kit 2.2.3.** Copy it over 2.2.2. Nothing else in an app has to change, unless it styles `#ktoast` itself. Only `kit.js` and `kit.css` are different.
- `toast()` messages close with a tap or Escape, and have a read aloud button. The words are in a `p` with `role="status"` inside `#ktoast`, so the button isn't announced with them.

### Fixed
- A tap on a message went through to what was behind it.

### Saved data
- No change.

## [1.3.2] - 2026-12-31

### Changed
- **Shared kit 2.2.2.** Copy it over 2.2.1. Nothing else in an app has to change. Only `snapshot.js` is different, apart from the version number.

### Fixed
- The picture for feedback left out colors made with `linear-gradient`, so theme swatches were blank. They are painted now. Photos, `url()` and other kinds of gradient are still left out.
- The picture left out the browser's own checkboxes and round choices. Their outline now shows everywhere.

### Security
- A tick could be private, such as in a list about someone's day. Whether a box is ticked shows only inside a part marked `data-safe`, or in an app with `pictures: 'open'`.

### Saved data
- No change.

## [1.3.1] - 2026-12-30

### Changed
- **Shared kit 2.2.1.** Copy it over 2.2.0. Nothing else in an app has to change.

### Fixed
- The small picture in Feedback was 32 pixels wide on a phone. It is now at least 48, so it's easy to tap.
- Help search looks at the words people see. Before, `&amp;` was searched as it is written, not as "&".

### Security
- Help search no longer removes tags with a pattern, which CodeQL marks as "Incomplete multi-character sanitization". The result was only ever compared, never shown, so it couldn't be misused.

### Saved data
- No change.

## [1.3.0] - 2026-12-30

### Added
- **Shared kit 2.2.0.** Apps on 2.0.0 and 2.1.0 keep working.
- With `snapshot.js` loaded, the kit takes the picture for feedback by itself. An app no longer needs `APP.picture`, but can still give its own.
- A note beside the picture's box: add it only if it helps show what you're telling us about.
- `Kit.allSafe()`, for a sheet that shows only the app's own words, and `APP.leaveOut`, for parts to leave out of the picture.
- `tests/browser/private.js` and `picture.spec.js`: made-up private details on every screen, and a check that no screen was forgotten.

### Changed
- The starter app loads `snapshot.js`.
- An open pop-up is now part of the picture.

### Security
- **The picture covers every word, photo, drawing and QR code unless it's inside a part marked `data-safe`.** `data-private` wins inside a safe part. Only an app that shows nothing private sets `pictures: 'open'`. An app that forgets the setting is covered.
- Words hidden in a closed section are no longer painted.

### Fixed
- In the picture, a color with no blue in it, such as pure red, was left out. Drawings are now cut to their outline and as see-through as on the page. The page's own background shows, not black, and a line on one side of something isn't drawn all the way around.

### Saved data
- No change.

## [1.2.0] - 2026-12-30

### Added
- **Shared kit 2.1.0.** Apps on kit 2.0.0 keep working, and get the parts below when they take the new one.
- `back.js` and `back.css`: the phone's Back button, from Presence Billing. It closes pop-ups, asks before something typed is lost, and needs a second press to leave. A link to a place in the app, such as a room link, isn’t taken for a press of Back. It also works in an app without `kit.js`.
- `vote.js` and `vote.css`: voting on ideas, unchanged from the live apps.
- `snapshot.js`: the picture of the screen, unchanged from Vroom the vacuum. Off unless an app gives `APP.picture`.
- `Kit.talkBtn()`: the speech bubble, for an app's own screens. The kit puts it on every sheet by itself.
- `npm run check:kit` also checks `back` and `vote` files in an app without `kit.js`.

### Changed
- Feedback opens in a window of its own, `#kfeed`, on top of the sheet, so nothing half typed is lost. Afterward it offers **Send another**. A tap outside doesn't close it once something is typed.
- App details go in the message's `details`, not at the end of the comment, and star-only ratings can have them too. The App Feedback script already accepts this.
- The light and dark choices are **System**, Light and Dark. What people chose is kept.
- The five rating stars never wrap. They get smaller.
- In children's games, feedback doesn't go behind the grown-ups question any more, and voting does.

### Saved data
- No change to the list. Voting adds `voter`, `votes`, `votes.draft`, `votes.wait` and `ideas` under the app's own name, the same names the live apps use.

## [1.1.0] - 2026-12-30

### Added
- **One shared kit for every app**, version 2.0.0: `kit.js`, `kit.css`, `working.js`, `working.css`, `saves.js` and `beta.js`. It joins the twelve kits in the live apps. It is never edited inside an app: differences are settings in `version.js` or code in the app's own files. `docs/kit.md` lists every setting, and how to move each app.
- `npm run check:kit` compares an app's copy with the template. On GitHub it also asks the template which copies are real.
- `docs/moving-to-the-kit.md`, for moving the live apps one at a time.
- `.github/rulesets/protect-main.json`, to protect `main` by importing one file.
- `saves.js`, unchanged from the live apps, with its own tests.

### Changed
- The app looks for an update after 10 minutes away, not once an hour.
- The kit replaces the template's first version, which no app used. `about` is now `credits`, and colors and text size are part of the kit.

### Saved data
- No change to the list. The look is saved under the same name and in the same shape.

## [1.0.0] - 2026-12-29

### Added
- The standard PWA template: a working starter app in plain HTML, CSS and JavaScript.
- Reference versions of `kit.js`, `kit.css`, `working.js` and `working.css`, and the tester checklist.
- `data.js`: saving, upgrades, earlier copies and backup files that protect people's information.
- `optional/idb-store.js`: the same protection for IndexedDB, for apps that need it.
- Checks for syntax, code mistakes, PWA setup and readiness, with unit tests, and browser tests in Chromium at computer and phone sizes.
- Chromium (Chrome and Edge) is the supported browser engine. Firefox and Safari, including iPhones, aren't guaranteed.
- GitHub Actions workflows with read-only permission, issue forms, a pull request checklist and Dependabot.
- `CLAUDE.md`, five Claude skills and documentation.

### Saved data
- The starter app saves its list as shape 3. Shapes 1 and 2 were never published. They are examples of upgrades.
