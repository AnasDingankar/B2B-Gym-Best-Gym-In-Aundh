# B2B Gym — Website Redesign Proposal

**Fitness. Wellness. Lifestyle.** · Aundh, Pune · Founded 2012

A fresh, premium editorial website concept for B2B Gym, built as a fast, zero-dependency static site with an optional Node.js enquiry API.

## Run locally

```bash
npm start
# or: node server.js
```

Open `http://localhost:3000`. The site also works directly by opening `index.html` in a browser (forms then save locally and hand off to WhatsApp).

## Structure

| Path | Purpose |
|---|---|
| `index.html` | Semantic, SEO-friendly HTML with JSON-LD schema |
| `styles.css` | Design tokens, editorial typography, responsive layouts, animations |
| `app.js` | Navigation, filters, gallery lightbox, review carousel, form validation & WhatsApp handoff |
| `server.js` | Zero-dependency static server + `POST /api/enquiry` saving to `data/enquiries.json` |
| `assets/fonts/` | Locally hosted Cormorant Garamond & DM Sans variable fonts |
| `assets/img/` | Optimised WebP images (genuine B2B Gym photos + representative editorial photography) |

## Verified business information used

- Name, address (2nd Floor, B-Wing, Astral Court, Opposite Gaikwad Petrol Pump / Peter Donuts, Aundh, Pune, Maharashtra 411067), phone `+91 94223 21788` and WhatsApp `wa.me/919422321788` as supplied and cross-checked with `b2bgym.com` and public listings.
- Founded 2012 by **Dhaval Chorage** (ACE USA Certified Personal Trainer) and **Ketaki Chorage** (Post Graduate in Sports Nutrition) — per `b2bgym.com`.
- Nine listed disciplines: Strength, Cardio, Yoga, Weights, Zumba, Aerobics, Meditation, Flexibility, Toning — per `b2bgym.com`.
- Eco-friendly interior claim (first gym in India to use Vedic plaster and Vedic colours, with a natural air-cooling system) attributed to the business's published description.
- Team-based online training process (scientific fitness test & exercise counselling → personalized plan → dedicated trainer → nutrition counselling with unlimited connects; at least three professionals) — per `b2bgym.com`.
- Public Google review excerpts (verbatim, attributed to reviewer first name/initial and timeframe) as indexed by Top-Rated.online, snapshot June 2026.
- Verified social links only: Facebook `facebook.com/b2bgymaundhpune` and YouTube `youtube.com/@b2bgym`.

## Deliberate omissions (integrity notes)

- **No invented membership prices, packages or opening hours.**
- **No fabricated before-and-after photos, client results or testimonials.**
- **No unverified social links.**
- Authentic B2B Gym interior photos are explicitly labelled *"B2B Gym, Aundh · Authentic"*. All other photography is labelled as representative editorial/stock imagery and is never presented as the gym's own space, members or results.
- Before public launch, replace representative imagery with commissioned photography and obtain written consent for identifiable members appearing in authentic listing photos, plus connect the enquiry API to the gym's email/CRM.
