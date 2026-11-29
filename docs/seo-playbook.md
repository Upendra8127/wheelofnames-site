# SEO Playbook - wheelofnames-usa.com

Ye document tumhare liye hai (site par public nahi hota, `.htaccess` is folder ko block karta hai).

## 1. Sach pehle: kis keyword par rank ho sakta hai

| Keyword type | Misaal | Realistic? |
|---|---|---|
| Brand keywords (kisi aur ka naam) | "wheel of names", "pickerwheel" | **Nahi.** Ye wheelofnames.com aur pickerwheel.com ke naam hain. Log unhi ki site dhoondh rahe hote hain, aur Google brand search mein asli brand ko dikhata hai. |
| Bade generic keywords | "spin the wheel", "random name picker", "wheel spinner", "team generator" | **6-12 mahine, backlinks ke saath.** SERP mein wheelofnames.com, pickerwheel.com, miniwebtool, ahaslides, commentpicker jaise established sites hain. |
| Long-tail / use-case keywords | "secret santa name draw no self pick", "white elephant gift exchange rules", "random letter generator for scattergories", "number picker wheel 1 to 20", "equal teams random generator", "flag quiz wheel", "date night idea wheel", "NFL team picker wheel" | **Haan, 1-4 mahine.** Yahin se traffic shuru hoga. |

Search volume mere paas nahi hai. Google Search Console (2-4 hafte baad) aur Google Keyword Planner (free) se asli numbers dekho aur is table ko update karo.

### Brand aur URL structure par ek zaroori warning

- Tumhare 13 tool pages ke naam aur URL (Team/Yes-No/Number/Letter/Country/State/Color/Image/Date Picker Wheel, Instagram Comment Picker, MLB/NBA/NFL Picker Wheel) pickerwheel.com ke tool-naamon se milte hain, aur site ka naam "Wheel of Names" wheelofnames.com jaisa hai. Maine saara text naya likha hai, lekin **naam aur structure ki samaanta** ranking, AdSense review aur trademark ke liye risk hai.
- Agar UI/design/code bhi kisi aur site se liya gaya hai, to wo copyright ka masla ban sakta hai. Ye tum confirm karo.
- **Meri recommendation:** ek alag brand naam aur domain chuno (jaise "FairSpin" jaisa koi naam jo available ho), purane domain se 301 redirect lagao. Site abhi 1 saal purani hai aur 20-30 visits/din hain, isliye switching cost kam hai. Main brand naam config se poori site mein replace karne ki script bana sakta hoon jab tum naam chun lo.
- **Apni asli USP par khelo:** `/randomness-audit` (live 10,000-spin chi-square fairness test), tournament bracket, multi-wheel, aur "verifiable fair draw". Ye angle "provably fair wheel" ko tumhara apna keyword bana sakta hai.

## 2. Jo ab repo mein ho chuka hai (technical SEO)

- 15 templated pages ka unique content, 2 naye guides (Secret Santa, White Elephant), es/pt content, theek kiye hue titles/descriptions
- Fake reviews/ratings aur false claims hata diye (Tone.js, "Zero Tracking", "#1")
- Tone.js, Google Translate widget, Tailwind CDN hataye; static CSS + self-hosted fonts; WebP images (width/height ke saath)
- Duplicate HTML modals hataye; mobile reading width theek ki
- Contextual internal links (har tool page par "More wheels" block, blog par "Try the tools" list)
- Sitemap sirf indexable pages se, git-based lastmod; quality gate se auto index/noindex
- IndexNow (Bing/Yandex ko turant batata hai), live-site checker, weekly audit workflow

## 3. Deploy ke baad pehle 2 hafte (tumhe karna hai)

1. Naya code live karo, phir `check-live.bat` chalao. Ye ads.txt, robots.txt, sitemap aur har page check karta hai.
2. **Google Search Console** (search.google.com/search-console): property verify karo, `https://wheelofnames-usa.com/sitemap.xml` submit karo, phir URL Inspection se in pages ke liye "Request indexing" do: home, `/tools/picker-wheel`, `/tools/team-picker-wheel`, `/blog/secret-santa-rules-and-name-drawing-guide`, `/blog/white-elephant-gift-exchange-rules`, `/randomness-audit`.
3. **Bing Webmaster Tools**: site add karo, sitemap submit karo. Phir `npm run indexnow` chalao (ya GitHub Action apne-aap chalayega).
4. AdSense mein "ads.txt Not found" dubara check karo (Sites -> tumhari site). Agar `check-live` ads.txt par fail dikhaye to hosting mein file root par serve karwao.
5. Search Console mein "Pages" report dekho: jo pages "Crawled - currently not indexed" ya "Discovered" mein hain, unki list note karo.

## 4. Agle 90 din ka plan

| Hafta | Kaam |
|---|---|
| 1-2 | Deploy, GSC + Bing, IndexNow. Brand naam par faisla. |
| 2-4 | Har hafte 1-2 naye guides (`content/guides/*.json`): "random name picker for classroom", "how to pick a random winner for a giveaway", "icebreaker questions for teams", "truth or dare questions", "what to eat for dinner ideas" (har guide ke saath uska wheel). |
| 2-6 | Backlinks (neeche) |
| 4-8 | GSC se dekho kaun si queries impressions la rahi hain; unhi pages ka content gehra karo (FAQ, examples, tables), title/description ko query ke hisaab se badlo. |
| 6-12 | Jo pages page 2 par hain unhe backlinks + internal links se page 1 par dhakelo. AdSense review request karo (neeche checklist dekho). |

## 5. Backlinks (sabse zaroori, aur sabse mushkil)

Sirf genuine tareeke. Paid links, link farms, comment spam aur PBN se bachna, wo Google penalty la sakte hain.

- **Directories/listings:** AlternativeTo (as an alternative to random pickers), Product Hunt launch, SaaSHub, GitHub (repo public rakho, README mein link, topics: `random-picker`, `spin-the-wheel`).
- **Teachers aur educators:** teachers ke blogs/newsletters ko "free classroom name picker" pitch karo; Teachers Pay Teachers par free resource (lesson plan PDF) jisme tumhare tool ka link ho; r/Teachers jaisi communities mein sirf tab share karo jab unke self-promotion rules allow karein.
- **Data/asset based:** `/randomness-audit` ka asli result ("1 million spins ka fairness test") ek chhota data article banao aur math/teaching blogs ko pitch karo.
- **Embed widget:** `embed.html` mein attribution link wala "Powered by" jod do, taaki jo bhi embed kare tumhe link mile.
- **Video/Pinterest:** YouTube par 60-90 second tutorials ("Secret Santa draw kaise karein"), Pinterest par classroom/party pins. Description mein site ka link.
- **HARO-style:** Connectively/Qwoted/SourceBottle jaise platforms par teaching/party/giveaway sawalon ke jawab do.

Target: pehle 3 mahine mein 10-20 genuine, relevant sites se link.

## 6. AdSense review checklist

- [ ] ads.txt live aur reachable (`check-live.bat`)
- [ ] Naya code deploy ho chuka aur Google ne pages dobara crawl kar liye (GSC mein check)
- [ ] Koi fake review/testimonial/claim nahi (audit ye ab block karta hai)
- [ ] About, Contact, Privacy Policy, Terms pages live
- [ ] **EEA/UK visitors ke liye Google-certified consent banner (CMP).** Google ke current rules check karo, ye ads serve karne ke liye zaroori hai.
- [ ] Site par asli, kaam ki content: ab 53+ pages indexable hain
- [ ] Review tab request karo jab site stable ho, bar-bar request mat karo

AdSense approval ki koi guarantee nahi hai. "Low value content" ka matlab hai ki site ko original, kaam ki cheez deni hogi, aur wo ab kaafi behtar hai.

## 7. Measurement (har hafte 15 minute)

Search Console -> Performance: impressions, clicks, average position, top queries. Ek simple sheet mein note karo:
`date | impressions | clicks | avg position | indexed pages | new backlinks`.
Kaam karne ka sign: pehle impressions badhte hain (2-6 hafte), phir clicks.

## 8. GitHub Actions (Monday wala audit) ka matlab

GitHub Actions GitHub ke servers par chalne wala ek robot hai. Tumhare repo mein `.github/workflows/` ki files bata rahi hain ki wo kab, kya chalaye:

| Workflow | Kab chalta hai | Kya check karta hai |
|---|---|---|
| `ci.yml` | Har push/PR par | Tests (99), HTML validation |
| `seo-audit.yml` | Har Monday 03:00 UTC (8:30 AM IST), content badalne par, aur "Run workflow" button se | Content quality gate, titles/canonical/schema, sitemap sahi hai ya nahi, robots meta sahi hai ya nahi, aur **live site** par ads.txt/robots/sitemap/har page |
| `indexnow.yml` | Push par | Badle hue pages ko Bing/Yandex ko batata hai |

**Tumhe kya karna hai:**
1. Repo GitHub par push karo (Actions tab apne-aap dikhega).
2. Kabhi-kabhi GitHub -> Actions tab kholo. Hara tick = sab theek. Laal cross = kuch toota; run kholo, "Summary" mein report dikhegi (kaun sa page, kya masla).
3. Laal ho to local par `build-seo.bat` chalao, jo masla ho theek karo, phir push.
4. GitHub tumhe failed run ka email bhejta hai (notification settings mein).
5. Dhyan: public repo mein 60 din tak koi activity na ho to scheduled workflows band ho jate hain. Actions tab se "Enable" karke dobara chalu kar sakte ho.
6. Kisi secret/password ki zaroorat nahi.
