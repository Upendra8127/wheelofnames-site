# Local setup (Windows) - wheelofnames-usa.com

Is folder ko tum apne computer par chala sakte ho, changes kar sakte ho, test kar sakte ho aur phir final karke push/deploy kar sakte ho.

## Ek baar ka setup

1. **Node.js LTS** install karo: https://nodejs.org (version 20 ya 22). Install ke baad naya CMD/PowerShell khulna chahiye.
2. Zip ko extract karo, jaise `C:\Users\<tumhara-naam>\Downloads\wheelofnames-site`. Jis folder mein `package.json` dikhe, wahi project folder hai.
3. `setup-local.bat` par double-click karo (ye `npm install` chalata hai).

## Roz ka kaam

| Kaam | Kaise |
|---|---|
| Site local par chalana | `run-local.bat` double-click, ya `npm run dev`. Browser mein http://localhost:3000 khulega. Band karne ke liye `Ctrl+C`. |
| Content / FAQ / title badalna | `content/tools/<page>.json` (15 tool pages ka article + FAQ) aur `content/meta.json` (titles + descriptions) edit karo. Tool page ka HTML haath se mat badlo. |
| Edit ke baad sab update karna | `build-seo.bat` (ya `npm run build:seo`). Ye content apply karta hai, quality gate ke hisaab se index/noindex set karta hai, sitemap banata hai aur `reports\seo-audit.md` report likhta hai. |
| Tests | `run-tests.bat` (ya `npm test`). Sab tests pass hone chahiye. |
| Deploy ke baad live check | `check-live.bat` (ya `npm run check:live`). ads.txt, robots.txt, sitemap aur har page ko live URL par check karta hai. |

## SEO automation commands

| Command | Kya karta hai |
|---|---|
| `npm run build:seo` | Poora pipeline: guides, content, related links, images, CSS, head, indexing, sitemap, audit |
| `npm run build:css` | Tailwind CSS dobara banata hai (naye classes aane par) |
| `npm run images` | PNG/JPG ko WebP mein badalta hai aur width/height jodta hai |
| `npm run audit` | Sirf audit report (`reports\seo-audit.md`) |
| `npm run indexnow` | Saare URLs Bing/Yandex ko batata hai (deploy ke baad) |
| `npm run check:live` | Live site check |

Naya blog guide: `content/guides/<slug>.json` banao (kisi maujooda guide jaisa), `content/related.json` mein `blog` entry jodo, phir `npm run build:seo`.

Poori strategy: `docs/seo-playbook.md`.

## Quality gate (kaun sa page index hoga)

`scripts/seo-audit.js` har tool page, blog post aur es/pt page ko naapta hai:

- kam se kam **700 words** (es/pt ke liye 400)
- kam se kam **70% sentences unique** (doosre pages se copy nahi)
- title 25-65 characters, description 70-165 characters, ek `<h1>`, sahi canonical, valid schema

Jo page ye pass nahi karta, `npm run indexing` use apne-aap `noindex, follow` kar deta hai, taaki thin content Google tak na pahunche. Content sudharne ke baad `build-seo.bat` chalao, page khud index ho jayega aur sitemap mein aa jayega.

## Naya tool page jodna

1. Kisi maujooda tool page ki copy banao (jaise `tools/chore-wheel.html` ko `tools/my-tool.html`).
2. `content/tools/my-tool.json` banao. Format kisi bhi maujooda JSON jaisa (`blocks` = article, `faq` = 4+ sawal, optional `title`/`description`/`h1`).
3. `build-seo.bat` chalao, phir `run-tests.bat`.

## Git se push

```
git status
git add -A
git commit -m "Describe your change"
git push
```

## Problems

- **"node is not recognized"**: Node.js install karo aur naya CMD kholo.
- **Port 3000 busy**: server khud agle port (3001...) par chalega, terminal mein URL dikhega.
- **Changes nahi dikh rahe**: `Ctrl+F5` dabao. Local server service worker ko band rakhta hai, taaki purana cache na dikhe. Asli `sw.js` test karna ho to `node scripts/dev-server.js --with-sw`.
- **`npm test` mein jsdom error**: `setup-local.bat` dobara chalao.
