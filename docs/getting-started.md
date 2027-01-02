# Getting started

This takes you from nothing to a new app that is ready for its first real feature. Steps marked **You** are done by hand. Steps marked **Claude** can be handed over.

## A few words first

- A **repository** is a project's folder on GitHub, with its whole history.
- **main** is the official version.
- A **branch** is a separate copy where a change is made safely.
- A **commit** is a saved step, with a title.
- A **pull request** asks to bring a branch into main. It shows every changed line, and the checks run on it.
- To **merge** is to say yes to it.

## Before you start: protect your GitHub account (You)

Multi-factor sign-in is required before anyone works on our code. Whoever controls the GitHub account controls every app, and a stolen password alone must not be enough. GitHub calls it **two-factor authentication**, or 2FA. You do this once for your account, not for each app.

1. Install an authenticator app on your phone. Many password managers can do it too.
2. On GitHub, choose your picture at the top right, then **Settings**.
3. Under Access, choose **Password and authentication**.
4. Choose **Enable two-factor authentication**.
5. Scan the square code with the authenticator app, then type the six numbers it shows.
6. Choose **Download** to save your recovery codes, then **I have saved my recovery codes**.

**Don't lock yourself out**

- Keep the recovery codes somewhere safe that isn't your phone. Never put them in a repository, an email or a chat.
- Add a second way in. On the same page, choose **Add a passkey**.
- Use text messages only as a last resort.
- Sign out and in again once, while your old way in still works.

**If other people help**

- On a personal account, this has to be your own rule. Ask each person to show you that it's on before you give them access.
- In a GitHub organization, an owner can require it: the organization's **Settings**, then **Authentication security**, then **Require two-factor authentication for everyone in your organization**, then **Save**. Warn people first, because anyone without it can lose access.

If the app uses a Google Sheet or script, protect that Google account the same way.

`npm run check:setup` can't see whether this is on. See GitHub's guides to [setting it up](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication) and [requiring it](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-two-factor-authentication-for-your-organization/requiring-two-factor-authentication-in-your-organization).

## 1. Make the repository (You)

1. Open the [template](https://github.com/jimperry-panda2770/PWA-Template) on GitHub.
2. Choose **Use this template**, then **Create a new repository**.
3. Name it with small letters and dashes, such as `garden-notes`. The name becomes part of the web address, so choose carefully.
4. Choose **Public**. Free GitHub Pages needs a public repository. Leave **Include all branches** off.
5. Choose **Create repository**.

You get the files, but not the settings. The first checks will show a red X. **That is expected:** they fail until the app has its own name, id and icons.

## 2. Set up GitHub, before anything else (You)

Do this for every new repository, before any work on the app. GitHub never copies settings from the template. It takes a few minutes.

**Protect main**

1. Save [protect-main.json](../.github/rulesets/protect-main.json) to your computer.
2. In the new repository, open **Settings**, then **Rules**, then **Rulesets**.
3. Choose **New ruleset**, then **Import a ruleset**, and pick that file.
4. Check that it says **Active**, and that the bypass list is empty.
5. Choose **Create**.

It blocks direct changes, force pushes and deleting `main`. It also stops every merge until **All checks** passes. You don't have to add that yourself.

**Turn on security**

1. Open **Settings**, then **Advanced Security**.
2. Turn on **Dependabot alerts** and **Dependabot security updates**.
3. Turn on **Secret scanning** and **Push protection**, if they aren't on.
4. Next to **CodeQL analysis**, choose **Set up**, then **Default**, then **Enable CodeQL**.

GitHub sometimes moves or renames these.

## 3. Check the setup (Claude)

`npm run check:setup` lists what is on, what is missing and where to turn it on. It only reads, and never changes a setting. Anything it can't see, it asks you to look at. Claude runs it before the first pull request, and stops if something is missing.

For another repository: `npm run check:setup -- jimperry-panda2770/garden-notes`

## 4. Give the app its name (Claude)

In a chat that can reach the repository, say: "Use the new-app skill to set this up." Claude asks about the app, works on a branch, and opens a pull request.

By hand instead: follow the list in `.claude/skills/new-app/SKILL.md`. Then run `npm run checks`, which tells you what is still left from the template.

These have to match exactly, capital letters included:

| Where | Value for a repository called `garden-notes` |
| --- | --- |
| `manifest.webmanifest`, `id` | `/garden-notes/` |
| `version.js`, `url` | `https://jimperry-panda2770.github.io/garden-notes/` |
| `version.js`, `id` | `garden-notes`. **It can never change after publishing** |

## 5. Review and merge (You)

Open the pull request. Read **Files changed**, wait for **All checks**, try the app, then merge if you're happy.

## 6. Put it online (You)

Follow [Deployment](deployment.md). From then on, each merge into main can reach people's phones.

## A page that isn't an app

A page such as the app list doesn't need the whole template. It still needs a check called **All checks**, or the rule on `main` would stop every merge.

1. Copy `optional/page/checks.yml` to `.github/workflows/checks.yml`, and `optional/page/check-page.js` to `scripts/check-page.js`.
2. Merge that first. Then do step 2 above, and run the check in step 3.

## Work on your own computer

```bash
git clone https://github.com/jimperry-panda2770/garden-notes.git
cd garden-notes
npm ci
npm start
```
