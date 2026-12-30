---
name: update-from-template
description: Compare an existing app with PWA-Template and bring over chosen improvements, one app at a time. Use when Jim asks to update an app from the template or to match its standards.
---

# Bring template improvements to an existing app

**Never copy the template over an app.** These apps are used every day, and many differ on purpose.

1. **One app.** Jim names it. If the app list marks it TESTING, stop unless he named it knowing that. Follow `/start-change` there, with a branch such as `chore/template-1.1.0`.
2. **Get the template** in a separate folder: `git clone https://github.com/jimperry-panda2770/PWA-Template`. Read its `CHANGELOG.md` from the app's `template` version onward. No `template` in `version.js` means the app is older than the template.
3. **Compare every file, and change nothing yet.** `git diff --no-index --stat app-folder template-folder`, then read each difference. Sort them:

   | Group | Files | What to do |
   | --- | --- | --- |
   | Usually safe to add | `.github/`, `.claude/`, `CLAUDE.md`, `scripts/`, `eslint.config.js`, `.gitignore`, `package.json`, `docs/` | Add when missing. Merge by hand when present. Fit the checks to the app |
   | Shared, but may differ on purpose | `kit.js`, `kit.css`, `working.js`, `working.css`, `beta.js`, `theme.js` | Find who uses each function. Move single improvements, not whole files |
   | High risk | `sw.js`, `data.js`, all saving and upgrade code | Only with Jim's yes for that exact change, and an upgrade test from the published version |
   | The app's own | `version.js`, `manifest.webmanifest`, `index.html`, `app.js`, `styles.css`, icons, words | Never replace. Edit single lines when needed |

4. **Look for trouble, and write it down:**
   - `version.js`: `id` never changes. Some apps' `id` differs from their folder name, because their information is saved under it. Look for fields only this app has.
   - `sw.js`: the offline copy's name, extra copies such as a photo reader, `config.js` handling, notifications, and addresses it must not touch.
   - `manifest.webmanifest`: the `id` must stay `"/repository-name/"`. Changing it makes phones see a different app.
   - `kit.js`: different function names, `data-do` or `data-k` buttons, sign-in, admin roles, notes for one kind of person. Food Roulette, Fun Roulette and Needs List had none. Don't add it without a reason.
   - Saving: find every storage name (`grep -nE "localStorage|indexedDB|store\.(get|set)"`). Existing names and shapes stay. `data.js` can't read them until someone writes steps for them.
   - Google sign-in and Apps Script apps: keep their policy addresses, `config.js`, and any inline styles Google needs.
5. **Report to Jim:** what differs, what is this app's own, what could break, and a numbered list of suggestions with the benefit, risk and size of each. Say which you would leave out. **Wait for him to choose.**
6. **Make only the chosen changes,** in small commits. Start with checks and rules, which people never download. Leave saving and `sw.js` for their own pull requests.
7. **Test the app itself:** its own tests and the new checks. For anything people download, open the published version, save realistic information, update to the branch, and confirm that everything is still there, also without a signal.
8. When Jim agrees that the app matches, set `template` in `version.js`.
9. Use `/prepare-release`. List what was left out, and why. **Never merge.** Finish one app before starting another.
