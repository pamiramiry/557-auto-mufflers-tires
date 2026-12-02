# 557 Auto Mufflers & Tires: Design Rules (read before every change)

Built from the Nikta Auto Service template on 2026-12-02. Same structure, code and type; 557's own logo, colour, copy and photos.

- One-page site. Vanilla HTML/CSS/JS. No frameworks.
- Dark page throughout. The hero is a full-bleed video with overlaid text. Do not revert it to a split hero.
- Accent: the logo's blue #2288FC is the ONLY accent colour. Buttons and the pre-footer banner are filled #2288FC with near-black text #06121A (5.5:1). White on #2288FC is only 3.4:1, so never put white text on it. Links #5AAEFF. No red.
- CSS uses colour ROLE tokens (`--heading`, `--link`, `--btn-fill`, `--check`, `--stats-bg`, `--footer-bg`, `--banner-bg`, `--card`, etc.). Never write a raw colour in a rule.
- Fonts locked: Archivo (headings), Public Sans (body). No monospace.
- Business name is always written in full: "557 Auto Mufflers & Tires". Never shorten it to "557 Auto".
- Logo: the client's own file images/557-auto-logo-transparent.png, trimmed and exported unchanged as 557-auto-logo-96/192.webp. Never recolour or redraw it.
- NO grids of icon "blurb" cards. Use numbered lists, photo cards, or grouped lists.
- Exact-match phrase "Muffler, Exhaust & Tire Shop in Scarborough" must appear identically (same words, same comma, same "&") in: title tag, H1, first sentence, meta description, OG/Twitter tags, hero alt (lowercase form), JSON-LD description. Title = keyword first | brand last. Never reword it.
- Exactly one H1.
- Every H2 contains "Scarborough". Most also contain "Muffler", "Exhaust" or "Tire".
- Every major section ends with the CTA pair (Call + Get a Quote).
- Sticky mobile bottom bar (Call / Quote) always present.
- No [CONFIRM] placeholders on the page (removed 2026-12-02 at the user's request). Unknowns use a reasonable assumption, and every assumption is listed in QUESTIONS-FOR-OWNER.md. Add any new assumption to that file.
- Review quotes are verbatim (typos included), trimmed only with an ellipsis.
- No em dashes or en dashes anywhere. Write ranges as "Mon to Sat, 9 to 6".
- Brand line "Price upfront. Done on time. No upsell." appears at the end of Why Us and in the footer.
- Copy voice: plain, specific, the shop talking. If a paragraph could sit on any other shop's site unchanged, rewrite it.
- Names used: Rico, Shawn, Jay, Mo (all from reviews). The owner is not named yet.
- Founded 2015 (user, 2026-12-02): 11 years in business.
- No video slot in the About section (removed 2026-12-02).
- Header logo is 84px tall (64px compact and on phones), header 92px. Do not shrink it.
- Do not promote muffler deletes or straight pipes in our own copy (Ontario Highway Traffic Act noise rules). Reviews that mention them can stay as the customer's words.
- No brand logos for car makes. Text only.
- No aggregateRating in schema.
- Licence plates are blurred in every published photo. Originals live in images/src/ (gitignored).

## Hours note
Google shows Mon to Sat 9 to 6, Sunday closed, with odd entries on Tuesday (to 12 a.m.) and Wednesday (12 to 6 a.m.) that look like special or glitched hours. The site uses Mon to Sat, 9 to 6. Confirm with the shop.

## Photos
Six client photos (from their Instagram/Google): BMW X3 on lift, Mercedes-AMG S-Class, Ford Escape on lift, Ram 1500 on new wheels, Mercedes C63 engine bay, BMW with aftermarket intake. Low resolution (400 to 1200px wide). Ask for originals before launch.

## Hero video
images/hero.* and images/video/hero-mobile.* are the same sample clips as the Nikta preview (wheel and brake close-ups), marked "Sample video". Posters are frames from those clips. Swap for the shop's own footage when available, keeping each file under 2MB.

## Mobile polish (2026-12-02)
- Hero paragraph kept to one short line after the exact phrase. On phones the eyebrow is hidden, the H1 is smaller, the scrim is light at the top so the footage shows, and the trust bubbles are one swipeable row.
- The sticky mobile Call / Quote bar is hidden over the hero and slides up once the hero's CTA pair is scrolled past (main.js toggles .is-shown).
- Stats band uses numbers only (4.9, 64+, 11, 6). No word reels: "Mon to Sat" got clipped on phones.
