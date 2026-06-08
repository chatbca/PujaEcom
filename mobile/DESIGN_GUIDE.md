# Sacred Heritage Flutter App - UI/UX Design Guide

## Landing Page Overview

The landing page is the first screen users see when opening the app (for non-logged-in users).
It serves as a welcoming gateway to the Sacred Heritage platform with spiritual design elements.

### Key Components

1. **Header Section**
   - Om/Spiritual symbol (🕉️) with decorative border
   - App title: "Sacred Heritage" (elegant serif font)
   - Tagline: "Embrace the Divine" (small caps, spaced letters)

2. **Hero Banner**
   - Gradient background (Royal Maroon to Deep Gold)
   - Mandala pattern overlay (10% opacity)
   - Central message: "Discover Divine Puja Packages"
   - Sparkle emoji for visual interest

3. **Feature Cards (3 cards)**
   - Authentic Pujas (🙏) - Lotus Pink
   - Premium Quality (🕯️) - Saffron Rust
   - Fast Delivery (🌸) - Deep Gold
   - Each has circular icon container with accent gradient

4. **Call-to-Action Section**
   - Primary button: "Explore Puja Kits" (Royal Maroon, elevated)
   - Secondary button: "Browse Collections" (Outlined, Deep Gold)

5. **Footer**
   - Inspirational quote: "In every ritual lies the heart of devotion"
   - Small italic text with letter spacing

### Animation Details

**Fade-In Animation**
- Duration: 1500ms
- Easing: Ease In Out Quad
- Applied to: Header, hero, features, buttons

**Slide-Up Animation**
- Duration: 1200ms
- Easing: Ease Out Quad
- Vertical offset: 0 to 0.3
- Delay: 300ms
- Applied to: Hero section, feature cards, buttons

## Color Palette

### Primary Colors
- **Primary Gold**: #D4AF37 (Luxury accent)
- **Deep Gold**: #735C00 (Darker gold)
- **Royal Maroon**: #7B1E3A (Main text/buttons)

### Secondary Colors
- **Saffron Rust**: #E67E22 (Orange accent)
- **Lotus Pink**: #A03B56 (Pink accent)
- **Lotus Pink Light**: #FF93AA (Light pink)

### Neutral Colors
- **Ivory Background**: #FFFDF8 (Off-white background)
- **Surface Dim**: #DBD AD5 (Light gray)
- **Temple Indigo**: #1B1C19 (Dark text)
- **Outline**: #7F7663 (Medium gray)

## Typography

### Fonts Used
1. **EB Garamond** (Serif)
   - Display Large: 48px, 600 weight
   - Headline Large: 32px, 500 weight
   - Headline Medium: 24px, 500 weight
   - Used for: Titles, headers, elegant text

2. **Inter** (Sans Serif)
   - Body Large: 18px, 400 weight
   - Body Medium: 16px, 400 weight
   - Label Large: 14px, 600 weight
   - Used for: Body text, labels, CTA text

3. **Noto Sans** (For emojis)
   - Used for emoji sizing and alignment

## Component Specifications

### SacredButton
`
- Height: 56px (customizable)
- Border Radius: 12px
- Variants: Filled (Primary), Outlined
- States: Normal, Hover, Pressed, Disabled
- Icon Support: Optional leading/trailing icon
- Loading: Shows spinner when loading
`

### SpiritualCard
`
- Padding: 16px all sides
- Border Radius: 14px
- Border: 1.5px, accent color at 30% opacity
- Shadow: Blur 20, offset (0, 4), accent at 10% opacity
- Icon Container: 56x56px circular gradient
`

### MandalaBanner
`
- Height: 200px
- Border Radius: 16px
- Gradient: Top-left to bottom-right
- Shadow: Blur 30, offset (0, 10)
- Pattern: Concentric circles overlay
- Content: Icon, Title, Subtitle centered
`

### ProductShowcaseCard
`
- Aspect Ratio: 0.75
- Border Radius: 14px
- Image Area: Flex 3
- Info Area: Flex 2
- Badge for Featured: Top-right corner
- Shadow: Blur 20, deep gold at 20%
`

## Home Screen Structure

### Layout Hierarchy
1. AppBar (24px title, cart + menu icons)
2. Search Bar (16px padding, embedded hint)
3. Featured Banner (MandalaBanner)
4. Categories Section
   - Header + View All link
   - Horizontal scrollable carousel
   - 70x70px circular category icons
5. Features Section
   - 3 SpiritualCards stacked vertically
6. Puja Kits Section
   - Header + See More link
   - 2-column grid
   - ProductShowcaseCards

### Spacing System
- Horizontal Padding: 16px (default)
- Vertical Gaps: 24px (sections), 12px (items)
- Element Padding: 16px (cards)
- Border Radius: 12px-16px (consistency)

## Landing Page Animations Timeline

`
0ms ── Fade Controller starts
        |
        ├─ Fade animation: 0 → 1 (1500ms)
        │  - Applied to header, features
        │
        └─ 300ms delay
           │
           └─ Slide Controller starts
              ├─ Slide animation: (0, 0.3) → (0, 0)
              │  Duration: 1200ms
              │  - Applied to hero, cards, buttons
`

## Interactive Elements

### Button States
- **Normal**: Full opacity, elevation 8
- **Hover**: Slight scale increase (0.98x)
- **Pressed**: Scale down (0.95x)
- **Disabled**: 50% opacity, no elevation

### Card Interactions
- **Tap Feedback**: Ripple effect
- **Shadow On Hover**: Increased blur, offset
- **Icon Animation**: Optional subtle rotation

### Search Bar
- Focus border: Deep Gold, 2px width
- Unfocused border: Outline Variant, 1px width
- Prefix: Search icon
- Suffix: Filter icon

## Responsive Design

### Breakpoints
- Mobile: < 600px (default)
- Tablet: 600px - 904px
- Desktop: > 904px

### Padding Adjustments
- Mobile: 16px horizontal
- Tablet: 24px horizontal
- Desktop: 32px horizontal

### Grid Changes
- Mobile: 2 columns
- Tablet: 3 columns
- Desktop: 4 columns

## Accessibility Features

- High contrast ratios (WCAG AA compliant)
- Readable font sizes (minimum 12px)
- Tap targets: Minimum 48x48dp
- Alternative text for icons (via semantics)
- Color not the only indicator

## Design Inspirations

- Spiritual/Sacred geometry
- Indian temple aesthetics
- Mandala patterns
- Traditional puja imagery
- Modern minimalism
- Luxury design elements

## Implementation Notes

1. **Theme Integration**
   - All colors referenced from AppColors
   - Typography uses TextTheme from Material 3
   - Consistent with app_theme.dart

2. **Performance**
   - Use const constructors where possible
   - Lazy load images
   - Optimize animations (60fps)
   - Use SingleChildScrollView for scrolling

3. **Navigation**
   - Landing page → Home (if logged in)
   - Home → Detail pages
   - Consistent back navigation
   - Bottom sheet menu integration

## File Structure

`
lib/
├── screens/
│   ├── landing_page.dart          # Main landing page
│   ├── onboarding_carousel.dart   # Onboarding flow
│   ├── splash_screen.dart         # Splash with animation
│   ├── home_screen.dart           # Main app home
│   └── home_screen_new.dart       # Enhanced version
├── widgets/
│   └── design_system.dart         # Reusable components
└── theme/
    └── app_theme.dart            # Color & typography
`

## Usage Examples

### Using SacredButton
`dart
SacredButton(
  label: 'Explore Now',
  onPressed: () => navigateToExplore(),
  backgroundColor: AppColors.royalMaroon,
  icon: Icons.arrow_forward,
)
`

### Using SpiritualCard
`dart
SpiritualCard(
  icon: '🙏',
  title: 'Authentic Rituals',
  description: 'Curated spiritual kits',
  accentColor: AppColors.lotusPink,
  onTap: () => navigateToDetails(),
)
`

### Using MandalaBanner
`dart
MandalaBanner(
  title: 'Festival Special',
  subtitle: 'Exclusive puja kits',
  primaryColor: AppColors.royalMaroon,
  accentColor: AppColors.primaryGold,
  onTap: () => navigateToProducts(),
)
`

## Future Enhancements

1. Add splash screen animation variations
2. Create dark mode theme variant
3. Add haptic feedback on interactions
4. Implement gesture animations (swipe)
5. Add skeleton loaders for data
6. Create seasonal design variations
7. Add AR preview for products
8. Implement micro-interactions

## Design System Version
**Version**: 1.0
**Last Updated**: June 2026
**Designed for**: Flutter 3.9.2+
**Material Design**: Version 3
