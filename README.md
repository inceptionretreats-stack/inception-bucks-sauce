# BUCKS SAUCE — React recreation

A responsive React + Vite storefront recreated from recording `133958` and its eight accepted reference frames. The implementation is independently authored, using real brand imagery and fonts from [buckssauce.com](https://buckssauce.com/).

## Run

```sh
npm install
npm run dev
npm run build
npm run preview
```

React 19.3.0, React DOM 19.3.0, Vite 8.3.4, and the React Vite plugin 6.1.2 are pinned. The development workspace uses an ignored `node_modules` junction to the existing portfolio dependencies to conserve disk space. It is not required on a clean checkout.

## Reference inventory

- Near-black ground, warm cream text, tall Peperoncino headings and a deer logo fixed at the top left.
- A short concentric-circle introduction followed by a large, centered natural-ingredient statement and floating cut-fruit imagery.
- Four central ingredient accordion rows, with cream labels and a dark expanded panel.
- Four vivid product columns in mustard, orange-red, cherry red and peach, with transparent bottle photography and clear purchase controls.
- A dark brown three-pack builder, cream and outlined heading, four bottle choices, and three removable bottles arranged inside a large circle.
- Oversized outlined story numbers, ingredient imagery, food tiles, and a dense multi-column footer.

## Working behaviors

- Responsive desktop navigation and a phone menu, ingredient accordion, local product details and recipe dialogs.
- Single-bottle additions, a mix-and-match three-bottle builder with repeats and removal, and a $24 completed pack.
- A browser-persisted cart with quantity controls, line removal and computed totals.
- Explicit demo checkout. No payments, orders, inquiries or email messages are sent.
- Newsletter form saves only on the current device. Navigation panels explain unavailable live business services instead of implying a successful external action.
- Native accessible dialogs, keyboard Escape, focus return, visible focus styles, touch-sized primary controls and reduced-motion support.

## Intentional differences

Recipe tiles use locally encoded, silent seven-second excerpts of the original media. They play only while visible, pause offscreen or in hidden tabs, and use still posters with reduced motion. Serving dialogs remain available. Real checkout, store lookup, contact and wholesale services are outside this local recreation.

## Asset provenance

Product bottles, fruit photographs, ingredient icons, deer logo, food poster images, short silent recipe-video excerpts and the two font files were obtained from the official site's publicly served imagery/font assets. Source hosts: `buckssauce.com`, `images.prismic.io/buckssauce`, and `buckssauce.cdn.prismic.io/buckssauce`. These assets belong to their respective owners. This project is an independent portfolio recreation, not the official Bucks Sauce store.

## Motion fidelity update

The original live site was inspected in Chrome at initial load and across its scroll range. The full 26.8-second supplied recording was sampled at 2 fps to identify transition order and intermediate poses.

- Concentric-color loading reveal, logo with orbiting fruit, clipped headline entry and a full bottle-carousel hero with directional transitions, arrows, keyboard control and touch swipes.
- Pointer-reactive fruit characters, blinking eyes and bottle tilt; character loops pause when their scenes leave the viewport.
- Progressive 3D word unrolling, reversible scroll-driven fruit parallax, and desktop ingredient panels that pin and advance through all four qualities.
- Scroll-collapsing header with the original antler mark, rolling navigation labels, product-bottle entrance/hover choreography and sliding product controls.
- Keyed pack selections spring into place, rearrange smoothly on removal and seal the completed trio.
- Arched story heading and a pinned, curved 01 → 02 → 03 story track rather than three static columns.
- Visible-only local recipe clips and a contextual pointer cursor.
- Reduced motion shows readable static content and removes the long pin ranges, character loops and video autoplay. Phone layouts use a natural document flow for ingredients and stories.

Motion uses native CSS, Pointer Events, IntersectionObserver and event-scheduled requestAnimationFrame. No animation dependency was added.

## Structured QA

Validated in Chrome at 1440×900, 768×1024, 393×852, 320×740 and 844×390, plus Firefox desktop and WebKit phone. Coverage includes native anchors through pinned scenes, all product and pack controls, cart persistence and malformed storage, keyboard focus and dialog dismissal, local newsletter behavior, asset loading, media pause/resume and reduced motion. Invalid cart rows are ignored individually, duplicate rows merge, and quantity-limit feedback remains accurate. Short landscape windows use readable document flow. No real orders, payments, emails or external writes are made.
