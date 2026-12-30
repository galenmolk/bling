# Live status

A small Cloudflare Worker that stores whether Rob is in his video room.

- `/status` is public. The website reads it.
- `/` is Rob's private page. It needs the `STATUS_PASSCODE` secret (at least 12 characters).
- "Live" switches off after 4 hours, and "Add 1 hour" extends it. "Back in" switches to "not in" 10 minutes after the time given.

## The app

Rob installs the page from Chrome or Edge as "Live Status", on his phone and laptop. It's the same page in its own window.

- `public/` holds the app manifest and icons. Cloudflare serves it, without a passcode, and `wrangler deploy` uploads it.
- To change the icon, edit `icon.svg` and `icon-maskable.svg` (keep the shape in the middle 80%), then re-export the PNGs and `favicon.ico`.
- `src/client.ts` re-reads the status whenever the app comes to the front and once a minute. It never shows a status the server hasn't confirmed.
- There's no service worker on purpose. Browsers don't need one to install the app, and a cached status could be wrong.
- Don't change `id` in the manifest. An installed app is tied to this Worker's address: if that changes, Rob has to install it again.

## The numbers

The site reports visits and a few clicks to `/count`, and `/numbers` shows Rob the totals. Only totals per day are stored: no cookies, addresses or names.

- To count something new, add it to `src/numbers.ts` here and to `src/count.ts` in the site.
- `SITE_ORIGINS` in `wrangler.jsonc` lists the only sites that may report.
- Links tagged `?from=daily`, `?from=signature` or `?from=linkedin` show up under their own name.
- Opening the site once with `?count=off` leaves that browser out.

## Alerts

When Rob isn't on video, a visitor can leave a name and go into his room. The site posts the name to `/waiting`, and every device where Rob turned alerts on gets a notification (standard web push, no account or cost). Tapping it opens the room.

- Each device is turned on in the app, with **Turn on alerts**. The site only offers this when at least one device is on.
- The keys are made on first use and kept in storage. In another Cloudflare account, Rob turns alerts on again.
- Only the latest visitor's name is kept. It leaves his page after six hours.

## The scenario form

The site posts its form to `/scenario`, which emails it to `SCENARIO_TO` through Cloudflare. Replies go to the person who wrote. Nothing is stored here.

1. In Cloudflare, go to Compute > Email Service > Email Routing > Destination Addresses and add the address in `SCENARIO_TO`.
2. Open the email Cloudflare sends there and click **Verify email address**.
3. In another Cloudflare account, change the `workers.dev` name in `SCENARIO_FROM` to that account's.

Until the address is verified, the form opens the visitor's own email app instead.

## Set up in a Cloudflare account

1. Workers & Pages > Create application > GitHub, and pick this repo.
2. Name: `rob-status`. Root directory: `status-worker`. Leave the deploy command as `npx wrangler deploy`.
3. After the first deploy: Settings > Variables and Secrets > Add. Type Secret, name `STATUS_PASSCODE`.
4. Put `https://<the worker's address>/status` in `liveCall.statusUrl` in `src/site.ts`.

Moving to another account means repeating these steps there, then deleting the old Worker.
Changing the passcode signs out every device.

## Test it

    npm install
    echo "STATUS_PASSCODE=local-test-passcode" > .dev.vars
    npm run dev

To see each state on the website preview, add `?status=live`, `?status=back` or `?status=off`.
