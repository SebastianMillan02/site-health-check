# Site Health Check

Automated health checks for a live website, built with **Playwright** and run by **GitHub Actions** on every push, on every pull request, and once a day.

It currently watches my own site, [sebastianmillan.com](https://sebastianmillan.com), but it works on any site: change one variable and it checks yours.

## Why I built this

At Tipalti I owned the weekly releases for tipalti.com. The most useful thing I learned there: a release isn't done when it's deployed. It's done when you've **proven** the site still works. This repo is a small version of the safety net I used: checks that run on their own and fail loudly when something breaks, so a person doesn't have to remember to look.

## What it checks

Every check runs twice, on a desktop browser and on a mobile phone (Pixel 7).

| Check | Why it matters |
| --- | --- |
| Home page loads with no error, in under 5 seconds | The most basic sign the site is up |
| No JavaScript errors in the console | Broken scripts often mean broken forms or menus |
| Internal links aren't broken | Dead links hurt users and SEO |
| Page fits the screen, no sideways scrolling | The most common mobile layout bug |
| Page has a title | Shown in the browser tab and in Google |
| Meta description exists, 50–160 characters | What Google shows under your link |
| `<html>` declares a language | Needed by screen readers and search engines |
| Exactly one main heading (`h1`) | Clear structure for SEO and accessibility |
| Every image has alt text | Screen reader users can't see images |

## How it works

```
push / pull request / daily schedule
              │
              ▼
     GitHub Actions starts
              │
   install Node + Chromium
              │
   run Playwright tests ──► desktop + mobile
              │
     ┌────────┴────────┐
   pass              fail
     │                 │
 green check     red X + HTML report
                 with screenshots saved
```

- **`tests/smoke.spec.js`**: is the site up and usable?
- **`tests/seo-a11y.spec.js`**: SEO and accessibility basics.
- **`playwright.config.js`**: which site to test, which devices, retries.
- **`.github/workflows/site-health.yml`**: the CI pipeline.
- **`.github/pull_request_template.md`**: the checklist I use to review pull requests, including code written by AI agents.
- **`.github/dependabot.yml`**: opens a pull request weekly when a dependency needs updating.

## Run it yourself

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/SebastianMillan02/site-health-check.git
cd site-health-check
npm install
npx playwright install chromium

# Check my site (the default)
npm test

# Check any other site
BASE_URL=https://example.com npm test

# Open the visual report of the last run
npm run report
```

On Windows PowerShell, set the site like this instead:

```powershell
$env:BASE_URL="https://example.com"; npm test
```

To point the GitHub pipeline at another site, add a repository variable named `BASE_URL` under **Settings → Secrets and variables → Actions → Variables**.

## Design decisions

- **Runs daily, not only on push.** A site can break with no code change at all: a plugin update, an expired certificate, a hosting problem. The daily run catches those.
- **One retry in CI, none locally.** A single network hiccup shouldn't fail the build, but on my own machine I want to see every failure.
- **Link check capped at 30 links.** Enough to catch broken navigation while keeping the run under a minute.
- **The report is saved even when tests fail.** That's exactly when you need it most.
- **Tested both ways.** Before publishing, I ran it against a healthy page (all checks pass) and a deliberately broken one (all 7 planted problems caught).

## Reviewing AI-written code

I built this with help from an AI coding assistant, and I reviewed and tested every line before committing it. That's how I work with AI tools in general: they're fast at writing code, but the output still needs a person to check it really fits the project. The [pull request template](.github/pull_request_template.md) is the checklist I use for that.

## What I'd add next

- A Slack or email alert when the daily run fails
- Visual comparison screenshots, to catch layout changes between releases 
- A check that the contact form actually submits
- Testing several pages, not just the home page
- Adding more browsers coverage (include Safari, Firefox and more mobile devices)