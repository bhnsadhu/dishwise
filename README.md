# Dishwise

**Find something you want to order, with a reason behind every dish's score.**

**[Try it → dishwise.bhanusadhu.com](https://dishwise.bhanusadhu.com)** · Free, works without an account.

![Dishwise in dark mode: taste preferences change a menu's ranking, a dish opens to show its reasons, and a rating updates the picks.](docs/screenshots/demo.gif)

## The problem

A restaurant menu tells you what is available, but leaves you to compare every dish against your tastes, budget and restrictions.
Dishwise turns that comparison into a ranked menu you can inspect and correct.
It works from a photo, pasted text, a sample menu or a supported restaurant's published menu.

**The goal: help someone choose an order while making the evidence and uncertainty visible.**

## How it works

1. **Set your taste.** Choose cuisines, ingredients, flavours, heat, budget and things to avoid. Every preference is optional.
2. **Bring a menu.** Scan on your device, paste text, try a fictional sample, or find a supported restaurant by name, city or cuisine.
3. **Check the dishes.** Review extracted names, descriptions and prices before ranking a scanned or pasted menu.
4. **Read the reasons.** Open a dish to see what raised or lowered its score, whether an ingredient was stated or inferred, and which choices the restaurant lists separately.
5. **Rate what you try.** Ratings change recommendations on other menus. Guests save on their device; an optional account syncs taste and saved dishes.

![Dishwise's dark restaurant directory lists the five reviewed Champaign-Urbana locations, addresses and menu scopes.](docs/screenshots/restaurants.png)

The reviewed restaurant batch covers **5 locations and 230 listed dishes**:

| Restaurant | Included menu | Dishes in the reviewed batch |
| --- | --- | ---: |
| Watson's at The Yard | Chicken, sandwiches, tofu and sides | **19** |
| Kohinoor | Dinner food and the listed vegan dishes | **138** |
| KoFusion Downtown | Kitchen menu; separate sushi menu excluded | **24** |
| Fiesta Cafe | Weekday lunch specials and appetizers | **21** |
| Jupiter's Downtown | Starters, sides, grinders, salads and specialty pizzas | **28** |

This is a reviewed directory, not citywide coverage or a live availability feed. Each menu links its official source, identifies its scope and shows when Dishwise successfully fetched it. [Source details and checks](docs/RESTAURANT-MENUS.md).

## Product decisions

| Decision | Trade-off |
| --- | --- |
| Read menu photos in the browser | Photos stay on the device and OCR needs no paid API. Initial model loading and slower phones can make scanning take longer. |
| Explain an additive score | Every contribution can be traced to a preference or menu attribute. The result is a compatibility index, not a measured probability that someone will enjoy the dish. |
| Separate stated ingredients from typical recipes | A sparse menu can still be ranked, but inferred attributes carry weaker evidence and must stay visibly distinct. |
| Hold back dietary conflicts | Some uncertain dishes will miss the shortlist. Neither missing ingredient text nor a high match score establishes allergy safety. |
| Support reviewed restaurant sources | Specific adapters preserve menu structure, prices and optional choices. This limits coverage and requires maintenance when source pages change. |
| Offer a guest-first flow | Someone can try the complete ranking loop immediately. Cross-device persistence requires an account, and there is no collaborative recommendation model without real interaction data. |

## Architecture

```mermaid
flowchart TD
  subgraph inputs[Menu sources]
    direction LR
    Photo["Photo: local OCR"] ~~~ Text["Pasted or sample menu"] ~~~ Site["Official restaurant page"]
  end
  subgraph understanding[Understanding]
    direction LR
    Review["Review or source adapter"] --> Attributes["Stated and inferred attributes"]
  end
  subgraph ranking[Personalization]
    direction LR
    Taste["Taste and feedback"] --> Scores["Scores with reasons"] --> Picks["Diverse picks"]
    Picks -. "Ratings" .-> Taste
  end
  subgraph storage[Storage]
    direction LR
    Guest["Guest: this browser"] ~~~ Account["Account: Neon"]
  end
  inputs --> understanding
  understanding --> ranking
  ranking --> storage
```

Photo processing, menu enrichment and ranking run in the browser. The server fetches allowlisted restaurant pages and persists signed-in data through Neon.
The [architecture notes](docs/ARCHITECTURE.md) explain scoring and learning; [restaurant source notes](docs/RESTAURANT-MENUS.md) cover the server adapters.

## Hard problems

**Reading a menu photographed at an angle.** On a rendered phone-photo fixture, Tesseract produced **26.6% character error** and recovered **0% of prices**.
PaddleOCR's text-region detector reached **7.6% error** before lighting correction; flattening the paper brightness brought it to **0.3%**, with all expected dishes and prices recovered.
The two engines need different [preprocessing](src/lib/menu/preprocess.ts): the same correction made Tesseract worse, so its fallback path uses a separate profile.

**Keeping names, descriptions and prices together.** OCR reading order can jump between columns, and a tilted price may line up with another dish.
The [layout and parser](src/lib/menu/parse.ts) reconstruct rows and column gutters before assigning prices. On one real Thai-menu image, layout fixes increased recovered rows from **14 to 31**.
A description-specific test also caught `rice, black beans, pico` being mistaken for a section header. [Evaluation and remaining errors](docs/EVALUATION.md).

**Fetching real menus without inventing an order.** Five source adapters validate their expected food sections and reject incomplete markup.
Optional proteins, sides and toppings are displayed separately from the ingredients used for scoring. Multi-size prices remain text rather than quietly choosing the cheapest size; KoFusion's **24 dishes** retain missing prices because its source does not publish them.
The [restaurant loader](src/lib/restaurants) bounds requests, rejects arbitrary URLs and shows a source error instead of substituting sample dishes.

**Making recommendations auditable.** The [scorer](src/lib/reco/score.ts) adds named contributions and maps the total through a logistic function to a 0 to 100 index.
Tests check that displayed reasons reconstruct the score, restrictions hold dishes back, and ratings move similar dishes in the expected direction.
Shrunk feature weights temper a single rating; diversity selection keeps the shortlist from becoming several versions of the same dish.

## Results

| Evidence | Result and meaning |
| --- | --- |
| Current local checks | **145 tests passed**, with **1 opt-in live-source test skipped**. Typecheck and lint also pass. Tests cover ranking, provenance, parsing, account isolation and source failures. |
| Rendered OCR fixture | **26.6% to 0.3% character error** on the angled, shadowed menu after the engine and preprocessing changes. This is a controlled synthetic image, not a measured error rate across phone photos. |
| Real-menu processing | The dense bistro image improved from **30.8 to 10.6 seconds** while retaining **46 rows** in the recorded runner experiment. Other menus have different costs; phones have not been timed. |
| Restaurant release | **12 production browser checks passed** across desktop and mobile, covering search, source details, prices, personalization, saving and accessibility. |
| Broader deployed OCR release | The recorded production suite passed **132 checks**, with **2 real-account checks skipped**. Account browser tests otherwise use a mocked auth service; database isolation tests use PGlite. |

The [evaluation record](docs/EVALUATION.md) contains fixtures, raw-result paths, known failures and the boundaries of the account tests.
The [restaurant tests](tests/e2e/restaurants.spec.ts) and [source adapters](src/lib/restaurants) make the new coverage repeatable.

There is no real-user evidence yet that the ranking improves meal satisfaction or reduces ordering time.
The OCR experiments establish behavior on the documented images, not on every menu, language or phone.

## How it was built

1. **Explain the score first.** A domain vocabulary, ingredient provenance and additive recommender made the decision inspectable before a scanner was added.
2. **Complete the menu loop.** OCR and pasted text flowed through review into the same ranking model; guest state and optional account sync preserved feedback.
3. **Test difficult inputs.** Column layouts, degraded text and separate price lines exposed parser failures that clean menus hid.
4. **Change the OCR engine.** PaddleOCR improved difficult text; engine-specific preprocessing, row reconstruction and browser threading addressed the remaining quality and latency problems.
5. **Add sourced restaurants.** A single Urbana menu established the path, then four more adapters added section validation, separate options, variable prices and visible provenance.

## Tech stack

| Layer | Technology |
| --- | --- |
| App | Next.js App Router, React, TypeScript, Tailwind CSS |
| On-device OCR | PaddleOCR PP-OCRv6 tiny, ONNX Runtime Web, Web Workers; Tesseract.js fallback |
| Recommendation | Ingredient vocabulary, additive scoring, shrunk feedback weights, MMR diversity |
| Restaurant sources | Server-side fetch, Cheerio, source-specific validation and Next.js caching |
| Accounts and storage | Neon Auth, Neon Postgres, Drizzle; local browser storage for guests |
| Verification | Vitest, PGlite, Playwright, axe, reproducible OCR fixtures |
| Hosting | Vercel Hobby and Neon Free; no paid OCR, maps or restaurant-data API |

## Run it locally

```bash
# Install with Node.js 24. Guest mode needs no credentials.
npm ci
npm run dev

# In another terminal: typecheck, lint and unit tests.
npm run check

# Install the test browser, then exercise the user journeys.
npx playwright install chromium
npm run test:e2e

# Reproduce the rendered OCR comparison; this uses a browser.
npm run eval:ocr

# Build the app for production.
npm run build
```

[.env.example](.env.example) lists the optional Neon database and auth configuration. The [production deployment workflow](.github/workflows/deploy.yml) runs on manual dispatch and executes the checks before deploying; a documentation push alone does not deploy the site.

## Project structure

```text
src/app/                  Pages, account APIs and restaurant routes
src/components/           Taste editor, restaurant search and dish details
src/lib/domain/           Ingredients, archetypes and validated data shapes
src/lib/menu/             OCR, preprocessing, parsing and enrichment
src/lib/restaurants/      Reviewed directory, source adapters and caching
src/lib/reco/             Scoring, feedback learning and diversified picks
src/lib/db/               Signed-in persistence and isolation tests
src/lib/client/           Guest state and menu loading
tests/ocr/               Rendered fixtures and real-image experiments
tests/e2e/               Browser journeys and accessibility checks
docs/                    Decisions, evaluations and source coverage
```

## What's next

- **Coverage:** only the five reviewed locations are supported directly. An unsupported restaurant can still be scanned or pasted; search is not a general restaurant directory.
- **Menu changes:** a published page can be incomplete or out of date. Source failures are visible, missing prices stay missing, and optional choices do not describe a customized order.
- **Recognition:** English menus are the tested scope. Handwriting, glare, curved paper and the full range of phone performance remain unmeasured.
- **Decision quality:** a match score is not a satisfaction probability or an allergy clearance. Confirm restrictions with the restaurant.
- **Next measurements:** time to a first usable ranking, fields corrected after OCR, and ratings of recommended dishes compared with other orders. Expand restaurant coverage with the same source checks.

[Architecture](docs/ARCHITECTURE.md) · [Evaluation](docs/EVALUATION.md) · [Restaurant coverage](docs/RESTAURANT-MENUS.md) · [Reuse and attribution](THIRD_PARTY_NOTICES.md)
