# Omniscient
Study app for Chemistry (5 units), Trigonometry (7 units) and AP World History: Modern **Units 1–4** SAQ/LEQ practice (no DBQs, nothing after c. 1750). Static site + one optional serverless route. Everything except the AI buttons works with no API key and costs $0.

## Files
```
index.html        page shell, quiz engine, Chem Lab, Trig Lab, Save Code logic
css/theme.css     design system (midnight / sapphire / emerald / silver; Oxanium, Inter, STIX Two Text)
js/ui.js          router, home, subject pages, quiz view, periodic table, AP SAQ/LEQ studio
js/tutor.js       the floating tutor (bottom-right): built-in coaching + optional live AI
assets/           logo (from your GIF), favicon
js/core.js        answer checking (π, √, fractions, units), builders, formula parser, equation balancer
js/chem.js        problems ported from the Gas Unit Review, Matter Test Review and Semester 1 Exam Review
js/trig.js        problems ported from the M438 Trig/Calc A packet (Units 1–7)
js/ap.js          Units 1–4 SAQ/LEQ prompt library from the FRQ PDF
api/ai.js         Vercel route: personal AI coach with fair-use limits
vercel.json  .env.example
```
## Deploy (GitHub → Vercel)
1. `git init && git add . && git commit -m "Omniscient" && git branch -M main`, create an empty GitHub repo, `git remote add origin <url> && git push -u origin main`.
2. vercel.com → Add New → Project → import the repo → Framework Preset **Other** → Deploy (no build command).
3. Optional AI: Settings → Environment Variables → add `ANTHROPIC_API_KEY` (see `.env.example`) → Redeploy.

## How the per-student coach stays affordable
- Each browser gets an anonymous device id (in the Save Code too, so a student's allowance follows their progress). No login.
- **Points per UTC day:** coach = 1, study plan = 1, SAQ/LEQ feedback = 2. Defaults: 10 per device, 150 per IP (classrooms share an IP), 1500 global — edit with `PER_DEVICE_DAILY`, `PER_IP_DAILY`, `GLOBAL_DAILY`.
- Add a free **Upstash Redis** database and set `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` so limits are shared across all serverless instances (without it, limits are per-instance and reset on cold starts).
- Identical question+answer pairs are cached for 7 days and cost nothing. The default model is the small/cheap one (`ANTHROPIC_MODEL`), replies are capped (~120 words / 320 tokens), and only topic names and accuracy are sent — never names or full histories.
- Without a login the limit is "soft": clearing browser storage gives a new device id. The IP and global caps are the backstop. Also set a monthly spend limit in the Anthropic console.
- Profile: strengths/weaknesses are computed on-device from per-topic accuracy (strength = 4+ answers at ≥80%, needs work = 3+ answers under 60%). **Smart Practice** (free) drills the weakest units.

## Adding content
Banks are the `B` object (`chem1`…`chem5`, `trig1`…`trig7`). Builders: `nq` (number), `tq` (text), `sq` (list of solutions), `eqq` (balance an equation), `mc` (multiple choice). A bank entry can be a generator function (endless) or a fixed question. SAQ/LEQ prompts: edit the `APQ` array in `js/ap.js`.

## Fonts and design
Titles use **Oxanium**, UI text **Inter**, and chemical formulae plus AP evidence/source text use **STIX Two Text** (loaded from Google Fonts in `index.html`; system fallbacks are set). Colors live in the `:root` block of `css/theme.css`.

## The tutor and "AI isn't available"
The tutor (bottom-right) always works with built-in hints, walkthroughs, misconception comments and study plans. The **live AI** layer turns on only when the deployed site has a working `/api/ai`:
1. Add `ANTHROPIC_API_KEY` in Vercel → Settings → Environment Variables, then **redeploy** (variables only apply to new deployments).
2. Open `https://YOUR-SITE.vercel.app/api/ai` — it should show `"configured": true`. Add `?test=1` to make one tiny live call that verifies the key and model (limited to 5 per hour per IP).
3. Opening `index.html` from your computer, GitHub Pages or any host without serverless functions cannot reach `/api/ai`, so the tutor shows "Built-in tutor".
