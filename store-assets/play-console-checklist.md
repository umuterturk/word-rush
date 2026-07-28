# Play Console Update Checklist

Manual steps after merging this branch. Paste listing copy and upload screenshots in Google Play Console.

**App:** YazYaz: Kelime Oyunu (`com.yumogames.yazyaz`)  
**Console:** https://play.google.com/console → YazYaz → Grow → Store presence → Main store listing

---

## 1. Short & full description (Turkish)

Source of truth: [`play-listing-tr.md`](./play-listing-tr.md)

- [ ] Open **Main store listing** → language **Turkish (tr-TR)**
- [ ] Paste **Short description** (≤80 chars) from `play-listing-tr.md`
- [ ] Paste **Full description** from `play-listing-tr.md`
- [ ] Save draft

Optional English listing: [`play-listing-en.md`](./play-listing-en.md)

---

## 2. Phone screenshots

Source files: `public/screenshots/`

Upload order (recommended gallery sequence):

1. `home.png` — Türkçe kelime oyunu — hemen başla
2. `solo.png` — Harflere dokun, kelimeyi yaz
3. `timer.png` — Hızlı ol, bonus puan kazan
4. `versus.png` — Arkadaşınla 1v1 düello
5. `leaderboard.png` — Günlük ve haftalık sıralama
6. `badges.png` — Rozetleri topla, rekorunu kır

- [ ] Delete the previous 3 generic screenshots
- [ ] Upload all 6 PNGs above (945×2048, under 8 MB each)
- [ ] Confirm previews look correct in portrait
- [ ] Save draft

Feature graphic (keep unless redesigning): [`yazyaz-feature-graphic.png`](./yazyaz-feature-graphic.png)

---

## 3. Listing metadata sanity check

- [ ] App title: `YazYaz: Kelime Oyunu` (≤30 chars)
- [ ] Category: Word / Puzzle (or Games → Word)
- [ ] Privacy policy URL: `https://word-rush-b1a7d.firebaseapp.com/privacy.html`
- [ ] Contact email: `yumogamesco@gmail.com`

---

## 4. Submit

- [ ] Review store listing preview
- [ ] Submit for review / publish to production (or staged rollout)

---

## Notes

- Listing text and screenshot assets are version-controlled in this repo; Play Console is the live source of truth after upload.
- Dedicated captures for timer / leaderboard / badges screens can replace the current marketing composites later — see [`screenshot-spec.md`](./screenshot-spec.md).
