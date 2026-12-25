# /with/: a creator's free month link

Added 25 December 2026 for the paid per claim test (app repo,
`.claude/skills/creator-scout/SKILL.md` section 16).

`anticsapp.com/with/<slug>` goes through `404.html` to `/with/?v=<slug>`. The
page reads `/with/c/<slug>.json`:

```json
{"v":1,"name":"Shown name","ios_code_url":"https://apps.apple.com/redeem?ctx=offercodes&id=6787743558&code=CODE"}
```

- ONLY codes under Apple's HOSTEL_MONTH_RENEW offer: the page says the month
  renews, so a code that does not renew would make it untrue.
- One file each, never a shared list, so one creator's link does not hand out
  everyone's codes. Never list the slugs here.
- To stop a link (25 claims reached, or either side stops) set `ios_code_url`
  to null: the page goes plain, promises nothing and names nobody.
- Slug: lowercase letters, digits, hyphens, 25 characters at most. Tag
  `with-<slug>` on store links and on the visit row. Never rename one in use.
- The page says "Ad: we pay <name> for free months claimed here." Keep it.
- Run `node --check` on the script in `with/index.html` and on each line in
  `404.html` before any push.
