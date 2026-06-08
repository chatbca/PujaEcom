# Sacred Heritage - UI Screen Mockups & Wireframes

## LANDING PAGE LAYOUT

`
┌─────────────────────────────────┐
│         (Decorative Circle)     │
│                                 │
│              🕉️                 │
│         (Om Symbol +            │
│        Gold Circle)             │
│                                 │
│      Sacred Heritage            │
│     (EB Garamond 48px)          │
│                                 │
│      Embrace the Divine         │
│     (Spaced letters)            │
│                                 │
├─────────────────────────────────┤
│                                 │
│   ┌───────────────────────────┐ │
│   │                           │ │
│   │       ✨                  │ │
│   │                           │ │
│   │  Discover Divine          │ │
│   │  Puja Packages            │ │
│   │                           │ │
│   │  (Royal Maroon Gradient)  │ │
│   │  (Mandala pattern overlay)│ │
│   │                           │ │
│   └───────────────────────────┘ │
│                                 │
├─────────────────────────────────┤
│  Feature Cards (Stacked)        │
│                                 │
│  ┌─────────────────────────┐   │
│  │🙏│ Authentic Pujas      │   │
│  │  │ Curated spiritual... │   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │🕯️ │ Premium Quality     │   │
│  │  │ Hand-selected...     │   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │🌸│ Fast Delivery        │   │
│  │  │ Swift delivery...    │   │
│  └─────────────────────────┘   │
│                                 │
├─────────────────────────────────┤
│  Buttons                        │
│                                 │
│  ┌─────────────────────────┐   │
│  │  Explore Puja Kits  →   │   │
│  │  (Royal Maroon EL)      │   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │Browse Collections       │   │
│  │(Deep Gold Outlined)     │   │
│  └─────────────────────────┘   │
│                                 │
├─────────────────────────────────┤
│                                 │
│  "In every ritual lies...      │
│   the heart of devotion"       │
│  (Italic quote)                 │
│                                 │
└─────────────────────────────────┘
`

## HOME SCREEN LAYOUT (After Landing)

`
┌─────────────────────────────────┐
│ Sacred Heritage        🛍️(3) ☰  │ ← AppBar
├─────────────────────────────────┤
│ ┌──────────────────────────────┐│
│ │🔍 Search puja kits...   ⚙️  ││ ← Search
│ └──────────────────────────────┘│
│                                 │
│ ┌──────────────────────────────┐│
│ │                              ││
│ │     Festival Special          ││
│ │ Exclusive puja kits for...   ││
│ │                              ││
│ │   (Mandala Banner)           ││
│ │                              ││
│ └──────────────────────────────┘│
│                                 │
│ Categories        [View All]    │
│ ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐           │
│ │🕉│ │🕉│ │🕉│ │🕉│ │🕉│...   │ ← Horizontal scroll
│ │ │ │ │ │ │ │ │ │ │           │
│ │Cat1││ │ │ │ │ │ │           │
│ └─┘ └─┘ └─┘ └─┘ └─┘           │
│ (Circular 70x70)               │
│                                 │
│ Features                        │
│ ┌──────────────────────────────┐│
│ │🙏 Authentic Rituals          ││
│ │  Curated for ceremonies...   ││
│ └──────────────────────────────┘│
│ ┌──────────────────────────────┐│
│ │🌸 Premium Quality            ││
│ │  Hand-selected items...      ││
│ └──────────────────────────────┘│
│ ┌──────────────────────────────┐│
│ │⚡ Fast Delivery              ││
│ │  Swift delivery...           ││
│ └──────────────────────────────┘│
│                                 │
│ Puja Kits         [See More]    │
│ ┌─────────────┬─────────────┐  │
│ │     ✨      │     ✨      │  │
│ │  Puja Kit 1 │  Puja Kit 2 │  │
│ │  ₹2,999     │  ₹3,499     │  │
│ │ [Featured]  │             │  │
│ └─────────────┴─────────────┘  │
│ ┌─────────────┬─────────────┐  │
│ │     ✨      │     ✨      │  │
│ │  Puja Kit 3 │  Puja Kit 4 │  │
│ │  ₹1,999     │  ₹4,999     │  │
│ │             │             │  │
│ └─────────────┴─────────────┘  │
│                                 │
└─────────────────────────────────┘
`

## NAVIGATION FLOW

`
                    ┌─ Not Logged In
                    │
                    ├─→ Splash (2.5s)
                    │
                    ├─→ Landing Page
                    │   ├─ Explore Puja Kits
                    │   ├─ Browse Collections
                    │   └─ Login (via redirect)
                    │
                    └─→ Login Screen
                        │
                        └─→ Home Screen ✓
                    
                    ┌─ Logged In
                    │
                    ├─→ Splash (2.5s)
                    │
                    └─→ Home Screen (Direct)
`

## COLOR APPLICATION EXAMPLES

### Landing Page Hero
- Background: Royal Maroon → Deep Gold (gradient)
- Text: Ivory (white)
- Pattern overlay: White, 10% opacity
- Border: None

### Feature Cards
- Background: White
- Border: Accent color, 30% opacity
- Icon circle: Accent color, 20% gradient
- Title: Royal Maroon
- Description: Outline gray
- Shadow: Accent color, 10% opacity

### Buttons
- Primary: Royal Maroon background, white text
- Secondary: Deep Gold border, Deep Gold text
- Hover state: 10% darker
- Pressed state: 20% darker

## RESPONSIVE BREAKPOINTS

### Mobile (< 600px) - DEFAULT
- Full width components
- 16px horizontal padding
- Single column layout
- Touch-friendly (48dp buttons)

### Tablet (600px - 904px)
- 24px horizontal padding
- 2-column grid for products
- Larger card sizes
- Landscape support

### Desktop (> 904px)
- 32px horizontal padding
- 3-4 column grid
- Expanded hero section
- Side navigation option

## ANIMATION TIMINGS

`
Landing Page Animations:

0ms      300ms        1500ms       2400ms
│         │           │             │
Fade ────►Fade        (Complete)   Ready
          │           │
          Slide ──────►Slide
          (Start)     (Complete)
`

## COMPONENT STATES

### Button States
`
Normal:   [BUTTON TEXT →] (Full opacity, shadow)
Hover:    [BUTTON TEXT →] (Slightly lighter)
Pressed:  [BUTTON TEXT →] (Darker, reduced shadow)
Disabled: [BUTTON TEXT →] (50% opacity, no shadow)
Loading:  [  ⟳  ] (Spinner, disabled)
`

### Card States
`
Normal:   [CARD] (Static)
Hover:    [CARD] (Slight scale, increased shadow)
Pressed:  [CARD] (Ripple effect)
Selected: [CARD] (Border highlight, accent color)
`

## SPACING GRID (8px base)

`
Single unit:   8px
Double:        16px (default padding)
Triple:        24px (section spacing)
Quad:          32px (large spacing)
Card padding:  16px (all sides)
Card radius:   12-14px
Button height: 56px (7 units)
Icon size:     24-48px
`

## TYPOGRAPHY SAMPLING

Landing Page Header:
  Font: EB Garamond
  Size: 48px
  Weight: 600
  Color: Royal Maroon
  Letter Spacing: -0.5px
  Line Height: 1.1

Feature Card Title:
  Font: Inter
  Size: 14px
  Weight: 600
  Color: Royal Maroon
  Letter Spacing: Normal

Button Text:
  Font: Inter
  Size: 16px
  Weight: 600
  Color: White / Deep Gold
  Letter Spacing: 0.5px

## ICON USAGE

App Icons:
- Search: magnifying_glass
- Cart: shopping_bag_outlined
- Menu: menu
- Back: arrow_back
- Favorite: favorite_outline
- Location: location_on_outline

Emoji Icons (for spiritual elements):
- Om: 🕉️
- Hands pray: 🙏
- Lotus: 🌸
- Sparkle: ✨
- Candle: 🕯️
- Lightning: ⚡
- Flower: 🌼

## ACCESSIBILITY NOTES

1. Color Contrast
   - Gold on Maroon: 6.5:1 (AA compliant)
   - White on Maroon: 9.8:1 (AAA compliant)
   - Text size minimum: 12px

2. Touch Targets
   - Button: 56x56 minimum
   - Icon: 48dp minimum
   - Card tap area: Full card

3. Semantic Elements
   - Proper heading hierarchy
   - Image alt text
   - Button labels
   - ARIA labels for icons

