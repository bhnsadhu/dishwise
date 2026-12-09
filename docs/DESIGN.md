# Design — "Creator-bright" (2026-12-09)

Dishwise looks like a bright, modern consumer product page: a soft cool-grey wash, big white rounded panels, black pill buttons, a floating pill nav, and one rose→saffron gradient on the words that matter. The home page says what the app does in one line and offers two actions (find a restaurant, scan a menu). Saffron stays on the logo tile, green still means "good match", red still means "held back".

This replaces "Saffron" (2026-10-29), which was a denser delivery-app layout.

## Tokens (`src/app/globals.css`)
| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `bg` / `card` | `#f4f3f7` / `#ffffff` | `#0c0c11` / `#17171e` | Page; cards and panels |
| `ink` / `sub` | `#0d0d12` / `#5b5b69` | `#f4f4f7` / `#a3a3b2` | Text, secondary text |
| `line` / `surf` | `#e3e2ea` / `#efeef4` | `#2a2a35` / `#20202a` | Hairlines; chips, list rows, inputs |
| `act` / `act-ink` | `#0d0d12` / `#fff` | `#f4f4f7` / `#0c0c11` | Primary pill buttons, active tab |
| `brand` | `#f2a71b` | `#f6b53c` | Logo tile, focus ring |
| `brand-text` | `#c2410c` | `#fb923c` | Text links |
| `grad` | rose → orange → saffron | lighter | `.grad-text` headline keyword only |
| `wash` | lavender → grey → peach | deep navy → black → umber | Hero background |
| `ok` / `no` / `warn` | unchanged | unchanged | Match, held back, uncertain reads |

The theme follows the system setting until the user picks one in the top bar; the choice is saved in `localStorage` (`dw-theme`) and applied before first paint.

## Type
- **Onest** (Google Fonts, OFL, `next/font`) for everything, 400–800. Display headings are 700 with tight tracking (−0.035em).
- **IBM Plex Mono** 500 (OFL) only for `.tag`: outlined uppercase labels such as step numbers and coverage.
- Wordmark: unchanged (`MarkSvg`, bowl & tick on a saffron tile).

## Components
| Component | Rule |
| --- | --- |
| Match pill | `NN% match`. Green at 70+, neutral at 55–69, muted below 55. **"Held back"** in red replaces the number for diet or allergy conflicts. The pill never relies on colour alone. |
| Dish card | Name, description, price and up to two short reasons. The whole card is a tap target (a stretched title button), so its accessible name is short. |
| Dish dialog | A bottom sheet on phones and a centred dialog on laptops. Shows the score, rank on the menu, every reason with its points and source (*On menu*, *Typical recipe* in a dashed outline, *Your ratings*, *Menu*), then rating, Save and Mark tried. |
| Cover art | Flat SVG illustrations per cuisine (`cover-art.tsx`), drawn for this project. Dishwise has no food photos and never fakes them. |
| Taste editor | Chips cycle love → avoid → clear. Heat, diet and budget are radio groups. Allergies are checkboxes. |

## Layout
- **Phone:** a single column with a floating pill tab bar (Home, Scan, Taste, Saved) and safe-area padding; account sits behind the person icon in the top pill.
- **Laptop (768 px and up):** a floating pill top bar holds four links (Scan a menu, Your taste, Saved, How it works), the theme toggle, Log in and the Repository button. Results use three columns: section index, menu, and sticky top picks. This layout is designed for laptops, not stretched from the phone layout.
- The content width is capped at 1240 px with 16 px side gutters, and there is no horizontal scroll at any width.

## Motion
Motion is short and functional: buttons scale on press, the sheet slides up, a match pill pops when a rating changes the score, and content fades in. Nothing loops. Under `prefers-reduced-motion`, every animation and transition is cut to 1 ms.

## Accessibility
- Every control is a real `<button>`, `<a>` or `<input>` with a 2.5 px saffron focus ring.
- Touch targets are at least 44 px.
- Conflicts are spelled out in words ("Contains shellfish"), never shown by colour alone.
- The E2E suite runs axe (WCAG 2.1 A/AA) on every page in light mode and on seven pages in dark mode.
