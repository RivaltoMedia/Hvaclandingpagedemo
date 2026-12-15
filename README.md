# HVAC landing page demo: Penrow Furnace Co.

A one-page portfolio concept by Rivalto Media. The business is fictional.
The page has one goal: get a furnace quote request, by form or by phone.
Plain HTML, CSS and JavaScript. Nothing to install: open `index.html` in a browser.

## Rebrand it for a client

1. **Open `settings.js`.** It holds the business name, phone, region, hours and colors. Save it and refresh.
2. **Edit the wording in `index.html`.** That includes the headline, the sample quote table, the steps and the questions.
3. **Swap the photo.** It's in `images/`, 700 and 1200 pixels wide. Keep the same file names and you won't need to change any code.

The form questions are in `index.html` too. If you change the answers for the furnace's age, update `TIPS` in `main.js` to match.

## Before a real client goes live

- [ ] Set `demo: false` in `settings.js`. This hides the fictional-business notices.
- [ ] Delete `<meta name="robots" content="noindex, nofollow">` if the page should show up in search engines.
- [ ] Find and replace the sample name and phone in `index.html` too, because link previews read it before `settings.js` runs.
- [ ] Change the `og:url` and `og:image` lines to the client's web address. They currently point to `penrow.rivaltomedia.com`. Replace `images/share.jpg` too.
- [ ] **Connect the form.** It doesn't send anything yet, even with demo mode off. It needs a form service or the client's booking system, and then a real confirmation message.
- [ ] Replace the sample quote with the client's own figures. The current prices are invented.
- [ ] Have the client confirm every promise: free visits, 30-day prices, one-day installation, financing and callbacks.
- [ ] Add a privacy policy link if the page will run with ads.

## Put it online (Cloudflare)

This demo is published by Cloudflare from its GitHub repository, at **https://penrow.rivaltomedia.com/**. The repository can be private: Cloudflare reads it directly.

- `wrangler.jsonc` holds the Cloudflare settings. The Worker is named `penrow-demo`, and the name must match the project in the Cloudflare dashboard.
- `.assetsignore` keeps the README, notes and settings files from being published as web pages.

To set it up:
1. Upload everything inside this folder to the repository (Ctrl + A, then drag in), and commit.
2. In Cloudflare, go to **Workers & Pages > Create application > Import a repository**. Pick the repository, name the project `penrow-demo`, leave the build command empty, and keep the deploy command as `npx wrangler deploy`.
3. When the deploy finishes, open the Worker, go to **Settings > Domains & Routes > Add > Custom domain**, and enter `penrow.rivaltomedia.com`.

After that, every commit to the repository updates the live demo.
