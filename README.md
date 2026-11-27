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

The recipe tiles use locally stored photographic poster images with serving-idea dialogs instead of downloading the original social-video streams. Real checkout, store lookup, contact and wholesale services are outside this local recreation.

## Asset provenance

Product bottles, fruit photographs, ingredient icons, deer logo, food poster images and the two font files were obtained from the official site's publicly served imagery/font assets. Source hosts: `buckssauce.com`, `images.prismic.io/buckssauce`, and `buckssauce.cdn.prismic.io/buckssauce`. These assets belong to their respective owners. This project is an independent portfolio recreation, not the official Bucks Sauce store.
