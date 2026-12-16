# Peak Pursuit Brand Guide

**Version 1.0 · Sky + Marigold**

Peak Pursuit is a Nepali-owned Himalayan guiding company. We give bespoke treks with
high-touch, personal care, and we look after our clients, guides and porters alike.
This guide keeps the brand consistent everywhere it appears: the website, social media,
print, gear and signage.

> Assets live in [`docs/brand/assets/`](./assets). The website implementation lives in
> `components/Logo.tsx` (logo) and `app/globals.css` (colour and font tokens).

---

## 1. Who we are

**Positioning:** Nepali-owned Himalayan guiding. Bespoke treks and genuinely personal care
for every client, guide and porter.

**Who we serve:** International travellers, mostly from English-speaking countries,
ranging from younger adventurers to people in early retirement.

**How we stand apart:** Most trekking companies compete on discounts, awards and
"years in business", in a loud, busy style. Peak Pursuit is the calm, warm, people-first
alternative: confident without boasting, and proud of how we treat our team.

### Personality

Trustworthy · Personable · Professional · World class · Safe · Bespoke · Warm · **Fun** · **Respected mentor**

**Think of Peak Pursuit as your warm, friendly uncle in the Himalaya.** He knows every
trail and teahouse, he always has your back, and he genuinely wants you to have the time of
your life. He sweats the details (permits, acclimatisation, safety) so you can relax, laugh
and enjoy the mountains. Serious about your safety, never serious about having fun.

**He's a respected figure on the mountain.** He knows everyone along the trail: teahouse
owners, villagers, and other guides and porters, who know who he is and respect him. He's a
mentor to the next generation of guides and porters, passing on his skill, safety
standards and way of caring for guests. When you travel with us, you're walking with the
guide other guides go to for advice.

| We are | We aren't |
|---|---|
| Calm and reassuring | Pushy or salesy |
| Personal, first-name warm | Overly casual |
| Proudly Nepali | A generic "adventure" brand |
| Expert, without making a fuss about it | Boastful |
| Playful, full of joy and good stories | Careless or jokey about safety |
| Protective: we've always got your back | Fussy or controlling |
| Well known and respected on the mountain | Name-dropping or showing off |
| A mentor who lifts up other guides and porters | Top-down or bossy |

### About us (boilerplate)

Use these as written, or trim them. Keep facts accurate; don't add claims we can't back up.

**One line** (social bios, email signatures, listings)

> Nepali-owned trekking in the Himalaya. Private and small-group treks, planned around you.

**Short** (website intro, social "About", brochure cover)

> Peak Pursuit is a Nepali-owned and operated trekking company in the Himalaya. We plan each trek around the people taking it and handle the permits and logistics, so you can enjoy the walk. We look after our guides and porters as carefully as our guests.

**Long** (website "What we do", partner and booking-platform listings, press)

> Peak Pursuit is a Nepali-owned and operated trekking company based in Kathmandu. We run private and small-group treks in the Himalaya. Each one is planned around the people taking it, down to your walking pace and how much rest you need at altitude. We take care of all the logistics, including permits, lodging, transportation, guides, porters and acclimatisation days.
>
> On the trek, we pay attention to the small things. Your masala tea will be waiting when you wake up, made the way you like it. If you need a slower day, we change the plan. Our founder, Raj, is also our lead guide, and we look after our guides and porters as carefully as our guests.

**Founder bio** (website About / "Meet your guide", brochures, press)

> Rajendra "Raj" Karki founded Peak Pursuit in 2026 and is still its lead guide. He was born in Solukhumbu, the district that includes Everest, and has more than 20 years of experience in the Himalaya. He started out as a porter, worked his way up to lead guide and has trained other guides along the way. He speaks Nepali, Hindi, English and French. Walk with him for a day and you'll see how many teahouse owners know him by name, and how often other guides and porters stop to say hi. Because he started as a porter himself, looking after our own team is the part of the business he's proudest of.

The building blocks for the About page (facts and components, not final copy) are in [`about-page.md`](./about-page.md).
Raj's full original bio is in [`raj-bio-original.md`](./raj-bio-original.md). What every trek includes (group size, deposit, meals, water, gear) is in [`trip-details.md`](./trip-details.md).

### Tagline

Peak Pursuit uses two lines, each with its own job:

| Line | Job | Where it goes |
|---|---|---|
| **Himalayan Guiding, With Care** | Descriptor: says *what* we do | Under the logo, email signatures, business cards |
| **We've Got Your Back, All the Way Up.** | Promise and personality: says *how it feels* | Website hero, social posts, brochures, merch |

**Decided:** use both lines as a pair. Other candidates we considered: *Big Mountains, Big Welcome* ·
*Come for the Mountains, Stay for the Family* · *Guided by the One the Mountain Knows* · *Expert Himalayan Guiding*.

---

## 2. Logo

The mark is **Ama Dablam**, one of the Himalaya's most recognisable peaks, with a string of
**prayer flags** forming the crossbar of the "A" in PEAK. It ties the name, the place and
Nepali culture together in one shape.

### Versions

Every logo comes as an **SVG** (vector, any size; text is converted to outlines, so no
fonts are needed) and a **PNG** (transparent background, 4000 px wide; symbols 2000 px).
Send printers, sign makers and embroiderers the SVG.

| Version | Files (`assets/svg/` and `assets/png/`) | Use it for |
|---|---|---|
| **Signature** | `peak-pursuit-signature` | Website, brochures, gear, signage: anywhere large, on white or light backgrounds |
| **Signature, no tagline** | `peak-pursuit-signature-no-tagline` | Where the tagline would be too small to read, or appears elsewhere |
| **Signature on Denim** | `peak-pursuit-signature-on-denim` | Solid Denim panels (background included) |
| **Signature, white** | `peak-pursuit-signature-white` | Over dark photos or video (transparent background) |
| **Simple** | `peak-pursuit-simple` | Small sizes, email signatures, documents, website navigation |
| **Simple on Denim** | `peak-pursuit-simple-on-denim` | The same uses, on Denim |
| **Simple, white** | `peak-pursuit-simple-white` | The same uses, over dark photos |
| **Symbol** | `peak-pursuit-symbol` | Stickers, patches, watermarks, small spaces |
| **Symbol, one colour** | `peak-pursuit-symbol-one-colour-denim` / `-white` / `-black` | Embroidery, stamps, engraving, single-colour printing. The flags are cut out, so whatever is underneath (fabric, paper, wood) shows through as the flags |
| **App icon** | `peak-pursuit-app-icon.svg` | White mountain with all five prayer flags on a Sky tile. Source for the icons below (also the website's favicon at `app/icon.svg`) |

**Icons and social** (ready to upload):

| File | Use |
|---|---|
| `icons/favicon.ico` | Browser tab (16, 32 and 48 px) |
| `icons/apple-touch-icon.png` | iPhone/iPad home screen (180 px) |
| `icons/icon-192.png`, `icons/icon-512.png` | Android home screen and web app manifest |
| `social/profile-picture-1080.png` | Instagram, Facebook, WhatsApp Business, Google profile picture |
| `social/og-image-1200x630.png` | Link preview image when the website is shared |

The "simple" logo spells out "Peak Pursuit" in full. Use it whenever readability is
most important, because some readers, especially at small sizes, may read the signature "PE▲K"
as "PEK".

### Rules

- **Minimum size:** use the Simple logo whenever the Signature logo would be narrower than
  **160 px** on screen or **40 mm** in print. The symbol alone should be at least **24 px**.
- **Clear space:** leave space on every side at least equal to the height of the prayer-flag band.
- **Corners:** the mountain has softened (rounded) corners. Don't sharpen them.
- **No snow cap:** the mountain is a single solid shape.
- **Prayer flags:** always five, in the traditional order (see §3).
- **Don't** stretch, rotate, outline, add shadows or effects, or recolour the mountain
  outside this palette.
- **Don't** place the logo on busy photos without a solid or darkened area behind it.

---

## 3. Colour

| Name | Hex | RGB | Role |
|---|---|---|---|
| **Himalayan Sky** | `#6CB4EE` | 108, 180, 238 | **Primary.** The mountain, icons, large colour areas. *Never text on white.* |
| **Denim** | `#1E5C96` | 30, 92, 150 | Wordmark, headings, body text, dark backgrounds |
| **Marigold** | `#FFC85C` | 255, 200, 92 | Accent and hospitality (the marigold welcome garland). Main buttons; lettering on Denim. *Never text on white.* |
| **Deep Marigold** | `#8A5200` | 138, 82, 0 | Marigold for small text on white: taglines, labels, links |
| **Glacier** | `#E5F3FD` | 229, 243, 253 | Soft background tint for sections and cards |
| **White** | `#FFFFFF` | 255, 255, 255 | Main background |

Button text on Marigold uses a darker Denim, `#10355A`.

### Prayer flags

Always the traditional five, in this order. The shades are warmed slightly, but **the
colours and order never change**. The flags carry real meaning for Nepali and Himalayan
clients.

| Order | Meaning | Hex |
|---|---|---|
| 1 | Blue · sky | `#1E5C96` (Denim, so it stands out on the Sky mountain) |
| 2 | White · wind | `#FFF8EE` |
| 3 | Red · fire | `#C8402F` |
| 4 | Green · water | `#2E7D4F` |
| 5 | Yellow · earth | `#F2A922` |

### Accessible pairings

| Text / foreground | Background | Contrast | OK for |
|---|---|---|---|
| Denim | White | 6.9 : 1 | All text |
| Denim | Glacier | 6.1 : 1 | All text |
| Deep Marigold | White | 6.4 : 1 | All text |
| White | Denim | 6.9 : 1 | All text |
| Marigold | Denim | 4.5 : 1 | All text (just passes; prefer bold or larger) |
| Dark Denim `#10355A` | Marigold | 8.1 : 1 | Button labels |
| Sky | White | 2.2 : 1 | ❌ Decorative only, never text |
| Marigold | White | 1.5 : 1 | ❌ Decorative only, never text |

Rule of thumb: **text is Denim, never pure black.** On Denim, use white or Marigold.

---

## 4. Typography

| Role | Font | Weights | Notes |
|---|---|---|---|
| **Logo & headings** | [Fraunces](https://fonts.google.com/specimen/Fraunces) | 700 (headings), 400 italic (quotes, subtitles) | Warm, crafted, established |
| **Body & interface** | [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) | 400, 600, 700 | Clear and friendly at any age |

Both fonts are free from Google Fonts. On the website they load in `app/globals.css`.

- Body text is **17 px or larger** on the web (our audience includes older readers).
- Line height for body copy is around **1.6**.
- Small uppercase labels (eyebrows, taglines) use Source Sans 3 Bold with wide letter-spacing (0.2–0.3em).
- Montserrat Bold for headings with Source Sans 3 or Lato for body was also explored. It is an
  acceptable, more modern alternative, but Fraunces is the standard.

---

## 5. Imagery

- **Real people over empty peaks.** Show guides, porters and clients: faces, smiles,
  teamwork. Landscapes are the backdrop, not the subject.
- Prefer our own photography and footage. Any stock footage must be licensed for
  commercial use.
- When text sits over photos or video, add a Denim tint (as in the homepage hero) so the
  text stays readable.
- Moving backgrounds must respect the visitor's "reduce motion" setting and fall back to a still image.

---

## 6. Voice

Write the way a trusted guide (or your favourite uncle) talks to a guest: warm, clear, reassuring, and fun.

- Use "we" and "you". *"We'll meet you at the airport."*
- Lead with care and planning, not adrenaline or discounts.
- Be specific and honest. Only make claims we can stand behind, such as how guides and
  porters are paid, equipped and insured.
- Keep sentences short. Many readers are planning a big, once-in-a-lifetime trip.
- Have fun with it. A little humour, warmth and storytelling is welcome, the way a
  favourite uncle would tell it. *"Yes, there will be dal bhat. Yes, you'll want seconds."*
- Never joke about safety, altitude or risk. On those topics we're calm, clear and reassuring.
- Let our standing on the mountain show through stories, not boasts. *"Pemba at the
  Tengboche teahouse has been saving us a table for years."* Real names and real
  relationships build trust better than claims of being "the best". (Illustrative example; use real names with permission.)

### Writing checklist

Our copy should sound like a person who knows the mountains, not like a template. Before
publishing, read it aloud and cut anything that sounds like generic marketing or AI-written
text (see Wikipedia's [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)):

- **Be specific.** Name the trek, the teahouse, the pass, the person. Specific details beat
  vague claims ("world-class", "unforgettable").
- **Sell the adventure.** We're selling a trip of a lifetime, so vivid adjectives are welcome
  ("legendary", "dramatic", "one of the great walks on Earth"). Pair each one with a real
  detail so it lands, and keep safety and logistics copy plain.
- **Use plain verbs.** "Is" and "has", not "serves as", "boasts", "offers" or "features".
- **Skip the stock phrases:** "every step of the way", "the time of your life", "nestled",
  "in the heart of", "rich tapestry", "a testament to", "embark on a journey".
- **No "not just X, it's Y"** and no "Y rather than X" contrasts.
- **Avoid lists of three for rhythm** ("your pace, your interests, your comfort"). List items
  only when there really are that many.
- **Avoid sweeping "from X to Y" ranges** ("from teahouse owners to porters").
- **Don't end on a tidy moral** or a summary sentence that restates the paragraph.
- **Vary sentence length.** A mix of short and long sentences reads as human; a run of
  same-length sentences doesn't.
- **Go easy on em dashes and bold text.** Use commas, colons and full stops.
- **Watch these overused words:** delve, crucial, pivotal, vibrant, showcase, highlight,
  underscore, enhance, foster, leverage, seamless, robust, landscape, dependable, quietly, steady.

---

## 7. On the website

| What | Where |
|---|---|
| Logo component (`<Logo variant="simple" \| "signature" />`, `<LogoMark />`) | `components/Logo.tsx` |
| Colour and font tokens (CSS variables) | `app/globals.css` (`:root`) |
| Favicon | `app/icon.svg` |
| Homepage hero video | `public/images/hero-trek.*` |

The website's existing CSS variable names map onto the brand palette:

| CSS variable | Brand colour |
|---|---|
| `--navy`, `--blue-deep` | Denim `#1E5C96` |
| `--midnight` | Deep Denim `#164A7A` (dark sections, footer) |
| `--blue-light` | Himalayan Sky `#6CB4EE` |
| `--amber-light`, `--gold-light` | Marigold `#FFC85C` |
| `--amber` | Deep Marigold `#8A5200` (labels, links, badges; changed from `#B26A00` in Dec 2026 to pass contrast) |
| `--amber-deep`, `--earth` | Deep Marigold `#8A5200` |
| `--cream` | Glacier `#EEF6FD` |
| `--font-display`, `--font-accent` | Fraunces |
| `--font-body` | Source Sans 3 |

### Trek difficulty

Treks use a 4-level scale shown as 1–4 small peaks plus a name. It replaced the ski-slope
symbols (green circle to double black diamond), which only skiers read at a glance. Names and
descriptions live in `lib/difficulty.ts`; the badge is `components/DifficultyBadge.tsx`.

| Level | Name | Means |
|---|---|---|
| 1 | Easy-going | Shorter days on good trails, mostly below 4,000 m |
| 2 | Moderate | 5–6 hours a day, some steep climbs, often up to 4,000–5,000 m |
| 3 | Challenging | Long days at high altitude, often above 5,000 m, on rough trail |
| 4 | Expedition | Glaciated high passes or a summit, sometimes with crampons and an ice axe |

---

## 8. Open items

- [x] Tagline pair chosen: *Himalayan Guiding, With Care* + *We've Got Your Back, All the Way Up.*
- [x] Raj's full name confirmed: Rajendra Karki.
- [ ] Official company name is **Peak Pursuit Trekking** (Dec 2026). Decide where the full name is used (footer ©, About, legal pages, structured data) vs the short brand name "Peak Pursuit" (logo, headings).
- [ ] Confirm Raj's languages (Hindi or not) and years of experience (since 2008 vs "20+ years"). See `raj-bio-original.md`.
- [x] First version of the About page is live at `/about` (`app/(site)/about/page.tsx`). Still needed: a real photo of Raj, and real trip stories for the "small touches".
- [ ] Update the website to match: the hero says "Est. 2018", and the About section describes a Sherpa guide with 12+ years who speaks Sherpa. The facts here are 2026, 20+ years, and Nepali, Hindi, English and French.
- [ ] Confirm the homepage hero video is licensed for commercial use, or replace it with our own footage.
- [ ] Update the guide portal (`/admin`) text logo to the new `<Logo />` component.
- [x] Vector (outlined) versions of the logos for print vendors are in `assets/svg/`.
