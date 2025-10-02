# OOLONG Web Style Guide (DeFi Convenience Store)

A design system for the OOLONG crypto brand — bringing the look and feel of a Japanese konbini into a DeFi strategy marketplace.

---

## Brand Concept
**OOLONG = The Convenience Store of DeFi.**  
Just as a konbini stocks everyday essentials, Oolong offers a curated shelf of looping, staking, lending, and trading strategies — quick, reliable, always open.

- **Vibe:** Playful, manga-bold, instantly recognizable.  
- **Experience:** Browsing DeFi strategies should feel like grabbing your favorite drink from a konbini shelf.  

---

## Palette

| Token              | Hex       | Usage                                              |
|--------------------|-----------|----------------------------------------------------|
| **Oolong Teal**    | #00DECD   | Primary brand anchor, hero sections, CTAs           |
| **Oolong Pink**    | #FDB8B8   | Single accent (highlight stripe, active CTA)        |
| **Oolong Porcelain** | #FEFDF2 | Default background, negative space, card fills       |
| **Oolong Cream**   | #FEEFCD   | Alt section backgrounds, subtle highlights          |

---

## Typography
- **Primary:** Inter (bold headlines, regular body)
- **Secondary flavor:** Sawarabi Gothic (Japanese feel for labels or badges)
- **Style:** Blocky, manga-esque headlines. Simple body copy.  
- **Numbers:** Tabular numerals for DeFi data consistency.

---

## Layout
- **Konbini shelf model:** grid of “strategy cards,” like bottles lined up.
- **Hero:** blocky bottle mark with tagline.  
- **Sectioning:** wide spacing, pastel background changes for rhythm.  
- **Navigation:** sticky top bar, simple labels: `Home | Shelf | About | Docs`.  

---

## Core Components

### 1. Strategy Card
Represents a DeFi strategy (like a product in a konbini).
- Background: Porcelain or Cream.
- Header: Teal strategy name.
- Accent: One Pink bar/stripe (unique to highlight APY or “Hot” tag).
- Data fields:
  - APY (big, bold)
  - Risk (small badge, color-coded)
  - Protocols used
  - Quick “Buy/Add” button

### 2. Strategy Shelf
Grid layout (2–4 cards per row depending on screen).
- Infinite scroll / lazy load like browsing products.
- Optional “aisles” (categories): Staking | Lending | LP | Leverage.

### 3. CTA Buttons
- **Primary:** Teal fill, white text.
- Hover: Pink fill, white text.
- Rounded corners = blocky (8px max). Konbini vibe.

### 4. Header/Nav
- Sticky bar.
- Logo left, menu right.
- Background alternates Teal/Porcelain depending on scroll.

### 5. Motifs
- Diagonal stripe elements in hero/footer.
- Looping vertical bar animation behind APY text.
- Imperfection: slight tilt/asymmetry in one element per page.

---

## Tone of Voice
- Simple, punchy, playful:  
  - “Grab a Loop.”  
  - “Hot Strategy of the Week.”  
  - “Always Open.”  
- Borrow from konbini + DeFi culture:  
  - Use **stickers/badges** like “NEW,” “LIMITED,” “HOT.”  
  - Speak to degens but in accessible language.  

---

## Example Copy Blocks

**Hero**  
> “OOLONG: Your Convenience Store for DeFi.  
> Grab a strategy. Always open.”

**Shelf Section**  
> “From staking classics to looping specials — pick your bottle and refresh your bag.”

**Strategy Card (example)**  
- **Name:** ETH-USDC LP Loop  
- **APY:** 32%  
- **Badge:** HOT  
- **Protocols:** Aave + Uniswap  
- **CTA:** [+ Add to Bag]

---

## Motion
- Hover effects: slight bounce or tilt, manga-style emphasis lines.
- Loop animations: subtle vertical bar animations to echo trading charts.
- Transitions: quick (150–200ms), snappy like grabbing a bottle.

---

## Dev Tokens

```css
:root {
  --oolong-teal: #00DECD;
  --oolong-pink: #FDB8B8;
  --oolong-porcelain: #FEFDF2;
  --oolong-cream: #FEEFCD;

  --font-primary: 'Inter', sans-serif;
  --font-secondary: 'Sawarabi Gothic', sans-serif;

  --color-text-dark: #101010;
}
