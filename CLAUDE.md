# دولاب الأدوية (dawa)

Installable phone app (PWA) for a household medicine cabinet. Arabic, RTL. Hosted on GitHub Pages; login and per-user state on Firebase (project `tawazun-app-3bdb3`, shared with the owner's other apps; data under `data/users/{uid}/dawa/...`).

## What is where
- Repo root: the built site. `data.bin` holds the medicine list and box photos, **encrypted** (ECDH P-256 + HKDF + AES-GCM). Only the owner's key opens it; the key lives in the owner's Firebase account after the first paste.
- `source/`: everything needed to rebuild: `src/` (UI + splash + login + sync + service worker), `tools/build-gh.mjs` (builds and encrypts), `data/key.pub.json` (public key only).
- The plain medicine list and photos are **not** in this repo. Their source of truth is the owner's private Claude artifact «دولاب الأدوية – نسخة التجربة» (slug `17b7b083-5b65-424c-8cf9-923ae562b137`): `catalog.json` + `thumbs/<id>.jpg`. That artifact is also the staging copy (no login).

## Adding or changing medicines (the owner sends box photos to Claude)
1. Read `catalog.json` and `thumbs/` from the private artifact (list_files / read_file).
2. Edit `catalog.json`: add the item (`id, s, ar, en, use, dose, note, short`, optional `vit`, `img`, `o` owner, `u` unit: s strip / b bottle / t tube / x box), its photo, and any `mix` warnings. To set expiry/thrown/owner/count from chat, add `marks[id] = {exp, out, o, n, at: Date.now()}` (newest `at` wins over the user's own edits). Bump `updated`.
3. Republish the private artifact (staging), show the owner, and only after approval:
4. Put `catalog.json` + `thumbs/` in `work/data/`, `source/src` in `work/src`, `source/tools` in `work/tools`, `source/data/key.pub.json` in `work/data/`; run `node tools/build-gh.mjs` in `work/`, then `tools/stage-repo.sh <repo>` (copies `dist-gh/*` to the repo root and runs the leak check); commit with a neutral message (no medicine or people names) and push.
5. The app picks up the new `data.bin` by itself (service worker update + reload).

## Opening, sync and cache (keep these rules)
- `splash.js`: the icon's capsule; the white half becomes the home gauge card, the indigo half becomes the banner. If data is late they become a full-home skeleton and the wait message shows inside the banner. The skeleton in `index.html` reuses the real home classes: change the home layout and the skeleton together. `--splash` in `app.css` tells `splash.js` the CSS is the matching one.
- `cloud.js`: opens from the phone's saved copy at once and syncs in the background. Nothing is uploaded before the account copy is read, and every upload is a transaction that merges field by field (`ft` = edit time of each field, newest wins). Never write `state/main` with a plain `setDoc`, and never delete an item to undo: save the old values as a new edit.
- `sw.js`: everything opens from cache. `build-gh.mjs` writes the sha256 of each file into it; a version installs only if every file matches, so files never mix. A new file must be added to `CORE` there.
- `tools/build-preview.sh` (run in `work/`) builds the staging copy into `dist-preview/`; it has two buttons that replay the normal and the slow opening.

Never commit `catalog.json`, `thumbs/`, the private key, or any medicine/person names in code, commit messages or file names. Never run a key generator: a new key would lock the owner out.
