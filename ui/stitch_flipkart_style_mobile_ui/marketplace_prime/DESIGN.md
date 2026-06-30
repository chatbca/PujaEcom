---
name: Marketplace Prime
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#424754'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0ef'
  outline: '#727786'
  outline-variant: '#c2c6d6'
  surface-tint: '#0059c8'
  primary: '#0056c3'
  on-primary: '#ffffff'
  primary-container: '#1f6feb'
  on-primary-container: '#fefcff'
  inverse-primary: '#afc6ff'
  secondary: '#6c5e00'
  on-secondary: '#ffffff'
  secondary-container: '#fee019'
  on-secondary-container: '#716300'
  tertiary: '#0b6b1d'
  on-tertiary: '#ffffff'
  tertiary-container: '#2e8534'
  on-tertiary-container: '#f7fff1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#afc6ff'
  on-primary-fixed: '#001944'
  on-primary-fixed-variant: '#004299'
  secondary-fixed: '#ffe338'
  secondary-fixed-dim: '#e2c600'
  on-secondary-fixed: '#211b00'
  on-secondary-fixed-variant: '#514700'
  tertiary-fixed: '#9df898'
  tertiary-fixed-dim: '#82db7e'
  on-tertiary-fixed: '#002204'
  on-tertiary-fixed-variant: '#005312'
  background: '#fcf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e5e2e1'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-bold:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.02em
  price-main:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
  price-strike:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-margin: 12px
  gutter: 8px
  stack-xs: 4px
  stack-sm: 8px
  stack-md: 16px
  section-gap: 24px
---

## Brand & Style

This design system is built for a high-volume, mobile-first marketplace that prioritizes utility, speed, and trust. The aesthetic is **Corporate / Modern**, focusing on high information density without sacrificing clarity. 

The brand personality is energetic and reliable, utilizing a bright, high-contrast palette to drive urgency and highlight value. Visual hierarchy is established through structured grids and clear iconography rather than decorative elements, ensuring the product always remains the hero. It evokes a sense of efficiency and accessibility for a broad, diverse user base.

## Colors

The palette is anchored by a vibrant "Action Blue" (Primary) and a "Value Yellow" (Secondary). 

- **Primary (#2874F0):** Used for key actions, search bar highlights, and navigation anchors.
- **Secondary (#FFE11B):** Reserved for brand moments, highlights, and "Sale" indicators to grab attention.
- **Success/Tertiary (#388E3C):** Specifically for pricing discounts, ratings, and positive stock status.
- **Neutrals:** A range of greys starting from `#212121` (Text Primary) down to `#F0F2F5` (Surface Background) are used to create structural separation.

## Typography

The design system utilizes **Inter** for its exceptional legibility at small sizes and high-density layouts. 

The type scale is compact. Headlines are kept under 24px to ensure they don't push content below the fold on mobile devices. Specific roles are defined for e-commerce needs, such as `price-main` for current pricing and `price-strike` for original costs. Use `label-bold` for navigation tabs and category labels to maintain readability at 12px.

## Layout & Spacing

The system follows a **Fluid Grid** model with a mobile-first focus. 

- **Margins:** A standard 12px outer margin is used for mobile screens to maximize horizontal real estate.
- **Density:** Spacing is tight (8px gutters) to allow for the "grid of cards" look common in large marketplaces.
- **Horizontal Scrollers:** Categories and featured products should utilize horizontal overflow scrolling with a partial card "peek" (approx. 20px) to indicate more content.
- **Mobile Reflow:** On desktop, the 2-column mobile product grid scales to a 4 or 6 column layout, maintaining the same aspect ratio for product imagery.

## Elevation & Depth

Visual depth is achieved through **Tonal Layers** and **Low-contrast Outlines** rather than heavy shadows.

- **Surface Levels:** The base background is light grey (`#F0F2F5`). Product cards and headers sit on a pure white (`#FFFFFF`) surface.
- **Borders:** A 1px hair-line border (`#E0E0E0`) is used to define product cards and search inputs, providing structure without visual weight.
- **Active States:** Subtle 2px bottom borders in Primary Blue are used for active tabs in the category bar.
- **Shadows:** Restricted to "sticky" elements like bottom navigation or floating filters, using a soft, 10% opacity neutral shadow with 4px blur.

## Shapes

The design system uses a **Soft** shape language to feel modern but structured.

- **Inputs & Cards:** 4px (0.25rem) corner radius is the standard for product cards and search bars.
- **Buttons:** Primary action buttons use an 8px (0.5rem) radius to feel more approachable and "tappable."
- **Promotional Badges:** Countdown timers and "Sale" tags use a 2px radius for a sharper, more urgent feel.

## Components

### Buttons
- **Primary:** Solid Primary Blue background with White text. Bold weight.
- **Secondary:** White background with Primary Blue border and text.
- **Sticky CTA:** Full-width buttons on mobile product pages with a slight elevation from the bottom.

### Search Bar
- White background with a 1px Primary Blue border.
- Includes a greyed-out placeholder and a search icon on the left.
- Optional voice search or camera icon on the right for enhanced utility.

### Product Cards
- Aspect ratio 1:1 for images.
- Content stack: Image -> Title (Max 2 lines) -> Rating Badge (Green, rounded-sm) -> Price Row -> Bank Offers (Blue text, small).
- Vertical alignment is preferred for high-density grids.

### Category Icons
- Circular or soft-square icons with a grey background stroke.
- Iconography should be thin-line or simple glyphs, accompanied by a 12px label below.

### Chips & Badges
- **Rating:** Small green box with white text and a star icon.
- **AD/Tag:** Small grey bordered box with 10px caps text for sponsored content.
- **Offers:** "with Bank" or "Discount" tags should always appear in Primary Blue to distinguish them from the base price.