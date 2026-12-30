# The shared kit

One kit for every app: sheets, messages, help, feedback, updates, sharing, read aloud, colors and text size. This is version **2.0.0**. It joins the twelve kits that were in our live apps in December 2026.

**The rule: never edit a kit file inside an app.** If an app needs something different, it goes in one of these places:

1. A setting in `APP`, in `version.js`.
2. A function on `APP`, or an action on `Kit.ACTIONS`, in the app's own file.
3. The app's own styles.
4. If none of those can do it, a new setting in the kit, added **here, in PWA-Template**, for every app.

| File | Job | Can an app leave it out? |
| --- | --- | --- |
| `kit.js`, `kit.css` | Everything on this page | Yes, together. An app without the kit is fine |
| `working.js`, `working.css` | The message that covers the screen while something happens. The same file as in the live apps | Only together with the kit |
| `saves.js` | Simple saving with warnings. The same file as in the live games | Yes |
| `beta.js` | The tester checklist | Yes |

## The version check

`Kit.VERSION` says which kit an app has. `npm run check:kit` compares each file, letter by letter, with the list in `scripts/kit-versions.json`. On GitHub it also asks the template whether that list is real, so changing the list doesn't help either. An app with an older kit still passes, and the check mentions the newer one.

To check any app from a copy of the template: `npm run check:kit -- ../garden-notes`

## Settings in version.js

Plain values only. `sw.js` sends this file to the page, and functions can't be sent. The checks catch one that slips in.

| Setting | What it does | Without it |
| --- | --- | --- |
| `id`, `name`, `version`, `url`, `notes` | Needed | |
| `inbox` | The feedback address | Feedback is off. Nothing is sent or stored |
| `lastingNumber: false` | Sends a new random number with each message, so messages can't be tied to a phone. For **Family Chore Assignments** and **3D Print Requests** | A random number stays with the phone, and the form says so |
| `contextLabel` | Words beside the box for app details, such as "Include what I was playing" | "Include where I was in the app" |
| `careful` | An extra line in the feedback form | No line |
| `max` | The longest comment | 1,000 characters, or 700 with app details |
| `looks: { indigo: 'Indigo', … }` | The kit has the "Colors and text size" screen. The first is the standard look | The app has its own screen |
| `fixed` | A line under that screen, such as which colors never change | No line |
| `icons: { horn: 'M…' }` | Extra icons, or a different drawing for one | The kit's icons |
| `helpExtra: [['Title', ['Words']]]` | Help topics that only show in a search | None |
| `grownUps: { actions: ['share', 'apps', 'install'], text: '…' }` | Puts those buttons behind the grown-ups question for ten minutes at a time | No question |
| `share`, `invite`, `more`, `thanks` | Sharing, the message that goes with it, our app list, and thanks | |
| `qr: 'qr.svg'` | A picture of the QR code, for an app without `qrcode.js` | Drawn by `qrcode.js`, or no code |
| `offline: false` | Changes "works without a signal" to "works like any other app" | Works without a signal |
| `buttons: 'k'` | The kit's buttons use `data-k`, because the app uses `data-do` itself | `data-do` |
| `readParts: '.card'`, `readBox: '.card'` | More pieces that read aloud reads as one, and places it can read by themselves | Headings, paragraphs, lists and so on |
| `tasks: [{ id, title, steps, url, open }]` | Things for the admin to do, ticked off by hand | None |
| `testing` | Shows the tester checklist, with `beta.js` and `checks.js` | Off |

Notes can be for one kind of person: `{ admin: '…' }`, `{ user: '…' }` or `{ child: '…' }`.

## Functions in the app's own file

| Function | What it does |
| --- | --- |
| `APP.context = () => 'Level: 3'` | App details for feedback. **Only about the app, never the person.** People see it, and can untick it |
| `APP.busy = () => playing` | True holds the update message back |
| `APP.waiting = () => { … }` | Called when an update arrives while busy. Call `Kit.banner()` at a good moment |
| `APP.beforeUpdate = () => { … }` | Finish saving. Return `false` to say not now |
| `APP.also = async message => { … }` | Keep the feedback in the app too, before it is sent. An error stops it and shows the reason |
| `APP.checks = () => [ … ]` | Admin tasks that go away by themselves |
| `APP.redraw`, `APP.resized` | Called after a task changes, or the text size |
| `APP.hushed = button => { … }` | Called whenever reading stops, to put the app's own button back. `button` is empty when none was pressed |
| `Kit.ACTIONS.grownmenu = () => { … }` | The app's own menu for grown-ups. A button with the action `grown` asks the question, then opens it |
| `self.ROLE = 'admin'` | Set it after sign-in: `admin` or `user` |

`careful`, `helpExtra` and `fixed` can also be functions, set here instead.

## Colors

Set these in the app's own styles, on `:root`, or on `#ksheet, #update, #ktoast, dialog.working, .kcard` when the app's colors are set lower on the page:

`--kit-bg`, `--kit-ink`, `--kit-soft`, `--kit-line`, `--kit-edge`, `--kit-main`, `--kit-on`, `--kit-pick`, `--kit-onpick`, `--kit-focus`, `--kit-warn`, `--kit-font`. Use `--kit-update: fixed` for a game that fills the screen.

An app that already uses the names in the template's `styles.css` doesn't need any. Draw each theme's swatch in the app's styles, as `#ksheet .sw-name i`.

## What the app can call

| | |
| --- | --- |
| Sheets | `open(title, html, closeWord)`, `close()`, `whenClosed(fn)`, `ask(title, text, yesWord, fn, { danger })`, `sheet` |
| Buttons | `ACTIONS`, `row(icon, text, action, now, id)`, `button(action, words, main)`, `readBtn()` |
| Words | `esc(text)`, `safe(text)` (never makes it safe twice), `toast(text)`, `say(text)`, `icon(name, slash)` |
| Reading | `speak(text, then)` returns false when the phone has no voice of its own, `hush()`, `speech` |
| Feedback | `queue(message)`, `sendBox()`, `sendRating({ stars, kind, comment })`, `phoneId()`, `newId()` |
| Sharing | `shareText(text, url)`, `qr(address)`, `installed()` |
| Help and updates | `help(topics, lead, extra)`, `startUpdates(before)`, `banner()`, `newer(a, b)`, `notesFor(note)` |
| Look | `looks(choices, now, label)`, `seg(name, choices, now, label)`, `tick(name, on, text)`, `lookName()`, `TEXTS`, `MODES` |
| Files | `saveFile(words or progress, name)`, `readFile(input)`, `backupHtml(what)` |
| Admin | `taskCard()`, `openTasks()`, `unused(days)`, `isAdmin()` |
| Settings | `store.get(key)`, `store.set(key, value)`, under the app's own name |

Buttons that work by themselves: `read`, `feedback`, `share`, `sharelink`, `install`, `news`, `apps`, `credits`, `check`, `update`, `later`, `reload`, `look`, `grown`, `tasks`, `close`.

`title`, and the words in `row`, `ask` and `tick`, are made safe by the kit. The `html` in `open` and the text of help topics are not: put `esc()` around anything a person typed.

## What always works the same

- **Read aloud** uses only voices stored on the phone, because some others send the words over the internet. Without one, the button is hidden. Give your own talking buttons the class `needs-voice`.
- **Text size** is Standard, Large, Larger and Largest, kept as `normal`, `large`, `xl` and `xxl` on `<html data-text>`.
- **Updates** are looked for when the app opens, and when someone comes back after 10 minutes or more.
- **Feedback** asks for Idea, Problem, Question or Comment.
- The kit adds `#update`, `#ksheet`, `#ktoast` and `#ksay` to the page if they aren't in `index.html`.

## working.js

| Call | What it does |
| --- | --- |
| `Working.run('Saving…', job)` | Shows the words until `job()` finishes, and returns its result. With a third number, only if it takes longer than that many milliseconds |
| `Working.show('Saving…')`, `Working.off()` | Shows it, and hides it |
| `Working.done('Saved.')`, `Working.fail('…')` | How it ended. A problem stays until it is closed |

After 8 seconds it says it is still working. After 70 seconds it can be closed.

## saves.js or data.js?

`saves.js` is for a game or a simple app that keeps one thing. It warns when saving fails, and puts damaged information aside, but it doesn't upgrade shapes. `data.js` does all of that, and is what the starter app uses. The starter app doesn't load `saves.js`. **Don't use both for the same information, and don't switch a live app from one to the other while moving it to the kit.**

## Changing the kit

1. Only in PWA-Template, on a branch.
2. Prefer a new setting whose missing value keeps every app as it was.
3. Raise `VERSION` in `kit.js`, and the number at the top of `kit.css`. If an app would have to change its own code, that is a major version.
4. Add tests to `tests/browser/kit.spec.js`.
5. Run `npm run kit:seal`. It records the new version, and refuses to change a released one.
6. Say in `CHANGELOG.md` what apps have to do.

Then each app gets it as it is, in its own pull request.
