# Knock Twice SEO plan: what's done on the site, and what to do off it

Updated December 22, 2026. The website changes are already in place. Everything in Part 2 happens on other websites and needs you, because each account has to be created and verified by the business owner.

---

## Part 1: Done on knocktwice.ca

| Technique | What was done | Where |
|---|---|---|
| **Query fan-out** | Five new guides, each answering the follow-up questions people (and AI search) ask after the first one. See the map in Part 3. | `/resources/...` |
| **Passage optimization** | Every question heading in the new guides is followed straight away by a highlighted 1–3 sentence answer, so Google and AI answers can quote one passage on its own. A test fails if a new question heading has no answer under it. | `src/content/articles.ts`, `tests/seo.test.ts` |
| **Semantic triples** | Answers are written as plain subject–verb–object facts ("Knock Twice installs…", "A semi-detached house usually needs…"). Prices come from the price list, so they can never go out of date. | the guides |
| **Schema optimization** | FAQPage markup on 46 pages (home, FAQ, services, areas, brands, guides), with only one per page. Prices are marked up as Offers in CAD. Service and Article markup links each page to the business, and articles list their outside sources as citations. The business is marked as service-area only, with no fake address. | `src/lib/schema.ts` |
| **Entity stacking (on-site)** | The business is tied to Wikipedia/Wikidata topics (home security, CCTV camera, smart doorbell, alarm, burglary, car theft, privacy and more), to Ontario, and to every city it serves. Your Google Business Profile is linked with `sameAs`. | `src/lib/schema.ts` |
| **OBLs (outbound links)** | Only to authorities: Toronto Police crime-prevention pages, the Privacy Commissioner of Canada and Ontario's Electrical Safety Authority. Each guide lists them under "Sources". A test blocks any other outside domain. | the guides |
| **Semantic content network** | Guides link to services, brands, areas and each other. Every city page now links to four planning guides. "More advice" now shows the most closely related guides. | area and article pages |
| **AI-readable summary** | `/llms.txt` gives AI assistants a plain-text summary of the business, prices, services, areas and guides, built from the same settings as the site. | `src/app/llms.txt/route.ts` |

**When you make each new profile below, send me its URL.** I'll add it to `business.social` in `src/config/business.ts`. That puts it in the site's `sameAs` markup, which is how Google connects all your profiles into one business.

---

## Part 2: To do off the site (owner only)

### A. Entity stacking: same name, phone and website everywhere

Copy these exactly, character for character, on every profile:

- **Name:** Knock Twice Security Systems
- **Phone:** 647-281-4541
- **Website:** https://knocktwice.ca
- **Email:** info@knocktwice.ca
- **Address:** leave it hidden, or "service area only". Never invent one.
- **Category:** Security system installer (or the closest available)
- **Short description:** Knock Twice Security Systems installs home security cameras, video doorbells and wireless alarm systems for homeowners in Toronto and the GTA, including equipment you already own.

Profiles to create, in order:

1. Google Business Profile (done, keep it active)
2. Bing Places: import straight from Google
3. Apple Business Connect: this feeds Apple Maps and Siri
4. Facebook Page
5. Instagram
6. LinkedIn company page
7. YouTube channel: upload the 7-second porch video
8. Nextdoor business page
9. Yelp (in progress; see `directory-listing-kit.md`)

### B. Citation seed sites (Canada)

These directories feed many others. Start with the first four:

1. **Foursquare for Business:** feeds MapQuest, Uber and many apps
2. **Yelp.ca**
3. **Better Business Bureau (BBB) serving Central Ontario:** free listing; accreditation is optional and paid
4. **Yellow Pages (yp.ca)**
5. **411.ca**
6. **Canadian Business Directory (canadabusinessdirectory.ca)**
7. **HomeStars:** the top home-services review site in Toronto
8. **Houzz:** professional profile
9. **Cylex Canada**, **Hotfrog Canada**, **iBegin**
10. **Local chambers of commerce** (Toronto, Vaughan, Mississauga): paid, but a strong local link

Use the same details from section A on every one, and keep a list of logins.

### C. Non-branded mentions

These are places people talk about your topic without naming you, and where a helpful answer can naturally mention you. The rule: **always say it's your business**, and answer the question first.

- **Reddit:** r/toronto, r/askTO, r/mississauga, r/ontario, r/homeimprovement and r/homesecurity. Search for "doorbell camera", "car theft driveway", "Ring install". Answer with the facts from your guides, for example winter battery tips or how to aim cameras without filming neighbours. Only add "I install these for a living (Knock Twice)" when it's relevant. Follow each subreddit's self-promotion rules.
- **Nextdoor:** when neighbours ask for camera recommendations, reply as your business page.
- **Facebook groups:** local community groups often have a weekly "business shout-out" thread.
- **Quora:** answer questions about home camera placement.

Never post fake customer reviews or pretend to be a customer. It breaks every platform's rules and Canada's Competition Act.

### D. Third-party listicles ("best security installers in Toronto")

You can't buy a real spot or write one yourself. To earn one:

1. Search Google for `best home security installers Toronto`, `best security camera installation Mississauga` and so on. Note which blogs and local sites publish these lists.
2. Once you have **5 or more genuine Google reviews**, email the editor:

> Subject: Local installer for your "best security installers in Toronto" list
>
> Hi [name], I run Knock Twice Security Systems, a Toronto/GTA company that installs home security cameras, video doorbells and wireless alarms, including equipment people have already bought. Our labour prices are published at knocktwice.ca/pricing, and we offer no-obligation written estimates. If you update your list, I'd be glad to answer any questions or send details. Our Google reviews: [GBP link]. Thanks, [name], 647-281-4541

3. Paid "best of" sites (ThreeBestRated, Expertise and similar) are advertising. That's fine if you choose to pay, but treat it as an ad, not a review.

### E. Press: launch announcement

Two options:

- **Free:** send the release below to local newsrooms and community papers (Toronto Star's community desk, Metroland/Toronto.com local papers, Vaughan Citizen, Mississauga News, insauga.com, Daily Hive's tips line). Post it on your Facebook Page and LinkedIn.
- **Paid wire** (Newswire.ca / Cision, roughly a few hundred dollars and up): gets wide syndication. These links are mostly "nofollow", but they help Google and AI tools see the business as real.

> **FOR IMMEDIATE RELEASE**
>
> **New Toronto company installs the security cameras homeowners already bought**
>
> TORONTO, ON, [date]. Knock Twice Security Systems has launched in Toronto and the Greater Toronto Area, installing home security cameras, video doorbells and wireless alarm systems, including equipment homeowners have already bought from retailers such as Costco, Best Buy and Amazon.
>
> "A lot of people have a camera still in the box because mounting it, getting the Wi-Fi right and setting up useful alerts is the hard part," said [owner name], founder of Knock Twice. "We do that part, then walk the homeowner through the app before we leave."
>
> The company publishes its labour prices online: [first camera $149, each additional camera $85, video doorbell $149], equipment extra. It gives no-obligation written estimates before any work starts. It also publishes free guides for homeowners, including a home security checklist drawing on Toronto Police Service crime-prevention advice.
>
> Knock Twice serves Toronto, Mississauga, Brampton, Vaughan, Markham, Richmond Hill, Oakville, Pickering and other communities across the GTA, Simcoe County and Hamilton.
>
> **Contact:** [owner name], Knock Twice Security Systems, 647-281-4541, info@knocktwice.ca, https://knocktwice.ca

Check the prices against `/pricing` on the day you send it.

### F. Reviews

Reviews are the biggest local ranking factor you can still grow, and you have **0** today. Use `review-request-texts.md` after every job, and reply to every review within a day.

---

## Part 3: Query fan-out map

Each first search leads to follow-up questions. Each follow-up now has a page that answers it.

| What people search first | Follow-up questions | Page that answers it |
|---|---|---|
| security camera installation Toronto | How much? Is equipment included? Monthly fees? | `/resources/security-camera-installation-cost-toronto`, `/pricing` |
| | How many cameras do I need? Detached, semi, townhouse? | `/resources/how-many-security-cameras-does-a-house-need` |
| | Battery or wired? | `/resources/battery-vs-wired-security-cameras` |
| battery doorbell camera | Does it work in winter? Why does it go offline? | `/resources/battery-security-cameras-in-winter` |
| doorbell camera neighbour | Is it allowed? Privacy zones? Hacking? | `/resources/home-security-cameras-and-privacy` |
| how to protect my home Toronto | Break-ins, car theft, holiday travel | `/resources/gta-home-security-checklist`, `/driveway-camera-installation` |
| Ring / Nest / Reolink installer | Will you install mine? | `/installation/[brand]`, `/services/customer-owned-equipment-installation` |
| security installer [city] | Do you come here? Travel charge? | `/service-areas/[city]` |

Next topics to write, once there's real job experience to draw on: video doorbells for condos and rentals; wireless alarm vs. monitored alarm; car-theft prevention for keyless cars; camera setup for elderly parents.

---

## Part 4: Check that it's working (monthly)

- **Google Search Console:** add knocktwice.ca, submit `https://knocktwice.ca/sitemap.xml`, and watch which questions bring impressions.
- **Rich Results Test** (search.google.com/test/rich-results): paste a service page and confirm FAQ, Service and Breadcrumb markup are detected.
- **Google Business Profile insights:** calls, website clicks and direction requests.
- Search the questions in Part 3 in Google and in ChatGPT or Perplexity, and note when Knock Twice starts to appear.
