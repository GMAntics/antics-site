# /with/

`anticsapp.com/with/<slug>` goes through `404.html` to `/with/?v=<slug>`, which
reads `/with/c/<slug>.json`: `{"v":1,"name":"Shown name","ios_code_url":"..."}`.
No file, or a null `ios_code_url`, means the plain page: nothing is promised.

Rules for adding one, and for changing the words, are in the app repo
(creator-scout skill, section 16). Run `node --check` on the script in
`with/index.html` and on each line in `404.html` before any push.
