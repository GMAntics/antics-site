# /h/: hostel and pub crawl QR page

Added 16 December 2026 on branch `feat/hostel-qr`.

## What it does

A printed poster or reception desk card ("Skip the 'so where are you from?'",
"Scan. Play tonight.") carries a QR for `anticsapp.com/h/<slug>`. GitHub Pages
has no such folder, so `404.html` sends it on to `/h/?v=<slug>`, which is
`h/index.html`.

- The slug must be lowercase letters, digits and hyphens, 40 characters at
  most. Anything else under `/h/` (`/h/Bad_Slug`, `/h/a/b`) goes to the generic
  page, `/h/` with no venue line.
- iPhone sees one button, "Get Antics on iPhone", to the App Store. Android
  sees "Get Antics on Android", to Google Play. A laptop sees both, plus a line
  telling them to scan the poster with their phone. Each phone also gets a
  small "Other phone?" link to the other store in case detection is wrong.
- Nothing redirects by itself: the visitor taps. A printed QR must never bounce
  anyone to the wrong store.
- No `apple-itunes-app` smart banner: its Get button carries no campaign tag
  and would skip a venue's free month code.
- If the venue is in `venues.json`, a small line says "For guests at <name>".
- If `venues.json` is missing, slow (over 2.5 s) or malformed, the generic page
  still works, and the store links still carry the venue's tag.

## Store tags

Every store link carries `hostel-<slug>` (plain `hostel` on the generic page),
the same way `/get/` carries `?c=`:

- App Store: `ct=hostel-<slug>&pt=129126454&mt=8`
- Google Play: `referrer=utm_source=antics_get&utm_medium=qr&utm_campaign=hostel-<slug>`

The house rule caps a tag at 32 characters (docs/campaign-tags.md), and
`hostel-` uses 7, so keep slugs to 25 characters or fewer. Longer slugs still
work; their tag is just longer than the rest. Tags are permanent once printed:
never rename a slug that is on a poster, add a new one instead.

## Adding a venue

Add one entry to `h/venues.json`, keyed by the slug:

```json
{"v":1,"venues":{
  "sample":{"name":"Sample Hostel","city":"Lisbon","ios_code_url":null},
  "new-place":{"name":"New Place","city":"Porto","ios_code_url":null}
}}
```

`name` is shown on the page (first 60 characters). `city` is for us only.
Check the file still parses (`python3 -m json.tool h/venues.json`) before
committing: a broken file does not break the page, but it does hide every
venue name. Then print the QR for `https://anticsapp.com/h/new-place`.

A slug that is not in the file still works: it gets the generic page with its
own tag.

## Adding a free month code later

When a per-venue Apple offer code exists, paste its redemption URL (it starts
`https://apps.apple.com/redeem`) into that venue's `ios_code_url`. Then, on
iPhone only, the main button says "Get your free month", goes to Apple's
redeem sheet, and the line "Ends by itself. Nothing renews and nothing to
cancel." appears. Anything other than an `https://apps.apple.com/redeem` URL
is ignored. Android never sees a free month. Apple's redeem URL cannot carry
`ct=`, so iPhone installs through a code are counted by redemptions of that
code, as for the promoter codes.

## What is counted

One `get_visit` row per page load, sent to the same sink with the same payload
shape as `/get/`: `{ code: 'hostel-<slug>', offer: 'none', dest }`, where
`dest` is `ios`, `android`, `desktop`, or `ios-redeem` (then `offer` is the
code from the redeem URL). It is sent once the venue file has settled, or on
the first tap if that is sooner. No identifiers, no cookies, a random session
id per load. No tap event, no `stay` rows, no Meta Pixel, no Cloudflare
beacon.

## Rolling back

Delete the `h/` folder and, in `404.html`, the comment and the one-line
`<script>` for `/h/` just below the `/j/` line. Printed QRs then land on the
normal 404 page.
