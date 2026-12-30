# The shared parts: kit.js and working.js

These are the **reference versions, 1.0.0**. In December 2026, twelve of our fifteen apps had a `kit.js`, all slightly different, and Food Roulette, Fun Roulette and Needs List had none. That is fine. **An app doesn't have to use this one, and nothing replaces an app's own copy by itself.**

## working.js and working.css

One job: cover the screen while something is happening, so nobody taps twice, then say how it ended.

**Needs:** only a page with a `<body>`. It makes its own dialog. The styles use `--go`, `--on`, `--p` and `--i` (button color, words on it, background, words), which `kit.css` sets. Without `kit.css`, set those four yourself.

| Call | What it does |
| --- | --- |
| `Working.run('Saving…', job)` | Shows the words until `job()` finishes, and returns its result. If it fails, the message closes and the error is passed on |
| `Working.run('Saving…', job, 100)` | The same, but only if it takes longer than 100 milliseconds |
| `Working.show('Saving…')` | Shows it until you call `done`, `fail` or `off` |
| `Working.done('Saved.')` | A tick and a final message. It closes by itself |
| `Working.fail('That didn’t work.')` | Stays until it is closed |
| `Working.on` | True while it is showing |

After 8 seconds it says it is still working. After 70 seconds it offers a way to close it. If the app has a fault, it says so instead of leaving the screen covered.

These two files were identical in every app that had them. Please keep it that way: change them here first, then in each app.

## kit.js and kit.css

**Needs:** `version.js` and `working.js` loaded first, the color names from `styles.css`, and these four elements in `index.html`: `#update`, `#ksheet`, `#ktoast` and `#ksay`.

**The app can give it, in `version.js` or `app.js`:** `id`, `name`, `version`, `url`, `notes` (all required), `inbox`, `more`, `share`, `invite`, `thanks`, `careful` (an extra line in the feedback form), and the functions `context()`, `busy()`, `waiting()` and `beforeUpdate()`.

| Function | What it does |
| --- | --- |
| `Kit.open(title, html, closeWord)` | Opens the sheet. `title` is plain text. `html` must be the app's own, with `esc()` around anything else |
| `Kit.close()`, `Kit.whenClosed(fn)` | Closes it. Runs `fn` once, when this sheet closes |
| `Kit.ask(title, text, yesWord, fn, { danger })` | Asks first, and runs `fn` only after a yes |
| `Kit.esc(text)` | Makes any text safe to put into a page |
| `Kit.toast(text)`, `Kit.say(text)` | A short message on the screen, or only for screen readers |
| `Kit.ACTIONS.name = button => …` | What `<button data-do="name">` does |
| `Kit.row(icon, text, action, now)` | One line for a menu |
| `Kit.icon(name)` | An icon, by name. The list is `ICONS` in the file |
| `Kit.help(topics, lead)` | Help, with the version first and a search box |
| `Kit.startUpdates({ extra })` | Offline use and updates. Call it once, after the first screen is drawn |
| `Kit.banner()` | Shows "Update ready", if there is one |
| `Kit.store.get(key)`, `.set(key, value)` | Small settings, under this app's own name. `set` returns false when it couldn't save. For real information, use `data.js` |
| `Kit.queue(message)`, `Kit.sendBox()` | Keeps feedback until it is received. Both do nothing while `inbox` is blank |
| `Kit.saveFile(text, name)` | Gives the person a file |
| `Kit.qr(address)` | A QR code, or nothing without `qrcode.js` |
| `Kit.looks`, `Kit.seg`, `Kit.tick` | Pieces for the colors and text size sheet |
| `Kit.newer(a, b)` | True when version `a` is higher |
| `Kit.installed()`, `Kit.hush()` | Whether it runs from the Home Screen. Stops reading aloud |

**Buttons that work without any code:** `read`, `feedback`, `share`, `install`, `news`, `apps`, `about`, `check`, `update`, `later`, `reload`, `close`.

## Before moving an app to this version

- The older copies use `credits` where this one uses `about`, and some use `data-k` where this one uses `data-do`.
- Chore Pay, Print List and Presence Billing have their own feedback screens, admin roles and notes for one kind of person. This version has none of those.
- The older copies reload the page 6 seconds after **Update now**, whatever happened. This one waits for the new version, and explains if it didn't finish.
- This one removes offline copies only when the rest of the name is a version number, so `fun-` can't remove `fun-roulette-1.0.0`.
- Older copies of `kit.css` style more elements for games that have no styles of their own.

## Changing the shared parts

1. Change them here, in the template, on a branch.
2. Raise `VERSION` in `kit.js` and the numbers at the top of both kit files. Use the rules in [Versioning](versioning.md): anything that makes an app change its own code is a major version.
3. Add or change tests in `tests/browser/kit.spec.js` or `working.spec.js`.
4. Write in `CHANGELOG.md` what apps need to do.
5. After the merge, bring it to one app at a time with `/update-from-template`.
