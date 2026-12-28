# robanrud.com

One-page site for Rob Anrud, wholesale mortgage account executive. React, TypeScript and Vite, pre-rendered to static HTML and deployed to GitHub Pages.

## Run it

    npm install
    npm run dev

`npm run build` writes the finished site to `dist/`.

## Change it

Contact details, employer, loan types, photo, Mailchimp link and the live switch are in `src/site.ts`. Page wording is in `src/App.tsx`.

## Deploy

Every push to `main` deploys through `.github/workflows/deploy.yml`. In the repo, Settings > Pages > Source must be set to "GitHub Actions".

## Launch checklist

- [ ] Rob approves the wording
- [ ] Employer compliance approves the site in writing
- [ ] Rob's NMLS ID added, if he has one
- [ ] Photo added
- [ ] Mailchimp form URL added, and its emails carry a postal address and an unsubscribe link
- [ ] Domain points at GitHub Pages, and is set under Settings > Pages > Custom domain
- [ ] `live: true` in `src/site.ts` (turns on search indexing, the sitemap and the robanrud.com address)
- [ ] LinkedIn profile links to the site
- [ ] Site added to Google Search Console

Don't publish rates, LTVs, credit scores or payments here without a compliance review.
