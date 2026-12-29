# Live status

A small Cloudflare Worker that stores whether Rob is in his video room.

- `/status` is public. The website reads it.
- `/` is Rob's private page. It needs the `STATUS_PASSCODE` secret (at least 12 characters).
- "Live" switches off after 4 hours, and "Add 1 hour" extends it. "Back in" switches to "not in" 10 minutes after the time given.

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
