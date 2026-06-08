# Sacred Heritage - Flutter UI Design System
## Complete Design & Implementation Guide

### 📋 Quick Navigation

#### 🎨 Design Documents
- **[DESIGN_GUIDE.md](DESIGN_GUIDE.md)** - Complete design system specifications
- **[UI_MOCKUPS.md](UI_MOCKUPS.md)** - Layout wireframes and specifications  
- **[DESIGN_REFERENCE_CARD.txt](DESIGN_REFERENCE_CARD.txt)** - One-page visual reference
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - Integration checklist

#### 📱 Screen Files
- **[lib/screens/landing_page.dart](lib/screens/landing_page.dart)** - Welcome screen (NOT login)
- **[lib/screens/onboarding_carousel.dart](lib/screens/onboarding_carousel.dart)** - 4-page onboarding
- **[lib/screens/splash_screen.dart](lib/screens/splash_screen.dart)** - Updated splash with routing
- **[lib/screens/home_screen_new.dart](lib/screens/home_screen_new.dart)** - Enhanced home screen

#### 🎯 Components
- **[lib/widgets/design_system.dart](lib/widgets/design_system.dart)** - 5 reusable components
  - SacredButton
  - SpiritualCard  
  - SacredHeaderSection
  - ProductShowcaseCard
  - MandalaBanner

---

## 🚀 5-Minute Quick Start

### 1. Copy Files to Project
`ash
# Copy to lib/screens/
cp landing_page.dart
cp onboarding_carousel.dart
cp splash_screen.dart  
cp home_screen_new.dart

# Copy to lib/widgets/
cp design_system.dart
`

### 2. Update Navigation in main.dart or splash_screen.dart
`dart
// Navigate to landing page for new users
final nextScreen = isLoggedIn 
  ? const HomeScreen() 
  : const LandingPage();
`

### 3. Test
`ash
flutter pub get
flutter run
`

---

## 🎨 Design System at a Glance

### Colors
- **Royal Maroon**: #7B1E3A (Primary)
- **Deep Gold**: #735C00 (Accent)
- **Lotus Pink**: #A03B56 (Features)
- **Ivory**: #FFFDF8 (Background)

### Typography
- **Headers**: EB Garamond (Serif)
- **Body**: Inter (Sans-serif)

### Components
- SacredButton - Custom spiritual button
- SpiritualCard - Feature cards
- MandalaBanner - Promotional banners
- ProductShowcaseCard - Product grid items
- SacredHeaderSection - App headers

### Animations
- Fade-in: 1500ms
- Slide-up: 1200ms (300ms delay)

---

## 📱 Screen Guide

### Landing Page (landing_page.dart)
First screen for new users - NOT a login screen
- Om symbol header
- Feature cards (3)
- Dual CTA buttons
- Smooth animations

### Onboarding Carousel (onboarding_carousel.dart)
Interactive onboarding flow
- 4 pages of introduction
- Page indicators
- Navigation buttons
- Call to action on final page

### Home Screen (home_screen_new.dart)
Main app interface after login
- Search bar
- Featured banner
- Categories carousel
- Puja kits grid
- Cart integration

---

## ✨ Key Features

✅ **Spiritual Theme**
- Om symbols throughout
- Mandala patterns
- Golden color scheme
- Sacred typography

✅ **Smooth Animations**
- Fade-in effects
- Slide-up transitions
- Page animations
- 60fps optimized

✅ **Accessibility**
- WCAG AA compliant
- 48dp touch targets
- High contrast
- Large fonts (12px min)

✅ **Responsive Design**
- Mobile-first
- Tablet support
- Desktop ready
- Flexible layouts

---

## 🔧 How to Use Components

### SacredButton
`dart
SacredButton(
  label: 'Explore Now',
  onPressed: () => navigateTo(),
  backgroundColor: AppColors.royalMaroon,
  icon: Icons.arrow_forward,
)
`

### SpiritualCard
`dart
SpiritualCard(
  icon: '🙏',
  title: 'Authentic Rituals',
  description: 'Curated spiritual kits',
  accentColor: AppColors.lotusPink,
  onTap: () => showDetails(),
)
`

### MandalaBanner
`dart
MandalaBanner(
  title: 'Festival Special',
  subtitle: 'Exclusive kits',
  primaryColor: AppColors.royalMaroon,
  accentColor: AppColors.primaryGold,
  onTap: () => shopNow(),
)
`

---

## 📊 File Size & Contents

| File | Size | Lines | Purpose |
|------|------|-------|---------|
| landing_page.dart | ~12KB | 350+ | Welcome screen |
| onboarding_carousel.dart | ~8KB | 250+ | Onboarding flow |
| design_system.dart | ~18KB | 500+ | 5 components |
| splash_screen.dart | ~5KB | 150+ | App intro |
| home_screen_new.dart | ~15KB | 400+ | Home interface |

---

## 🎯 Integration Checklist

- [ ] Copy all dart files to appropriate folders
- [ ] Copy design_system.dart to widgets/
- [ ] Update splash_screen.dart with new logic
- [ ] Test landing page animations
- [ ] Test onboarding carousel
- [ ] Verify colors on device
- [ ] Run flutter pub get
- [ ] Test on multiple devices
- [ ] Check performance (60fps)
- [ ] Deploy to test branch

---

## 🆘 Troubleshooting

**Animations not smooth?**
- Check device performance
- Verify 60fps target
- Review animation duration
- Check for heavy builds

**Colors look different?**
- Verify device screen brightness
- Check AppColors in theme
- Compare with DESIGN_REFERENCE_CARD.txt
- Test on multiple devices

**Components not showing?**
- Ensure design_system.dart is in widgets/
- Check imports in screen files
- Verify const constructors
- Run flutter pub get

---

## 📚 Documentation Map

`
mobile/
├── DESIGN_GUIDE.md               ← Start here for design specs
├── UI_MOCKUPS.md                 ← Visual layouts & wireframes
├── IMPLEMENTATION_SUMMARY.md     ← Integration instructions
├── DESIGN_REFERENCE_CARD.txt     ← Quick color/spacing reference
│
├── lib/screens/
│   ├── landing_page.dart         ← Welcome screen impl
│   ├── onboarding_carousel.dart  ← Onboarding impl
│   ├── home_screen_new.dart      ← Home screen impl
│   └── splash_screen.dart        ← Updated splash
│
└── lib/widgets/
    └── design_system.dart        ← Component library
`

---

## 🎓 Learning Resources

- **Flutter Animations**: https://flutter.dev/docs/development/animation
- **Material Design 3**: https://m3.material.io
- **Provider Pattern**: https://pub.dev/packages/provider
- **Google Fonts**: https://pub.dev/packages/google_fonts

---

## 📞 Quick Reference

**Need to change...**

Colors? → Edit lib/theme/app_theme.dart AppColors class
Animations? → Edit duration/curve in screen files
Spacing? → Edit padding values in design_system.dart
Typography? → Edit TextTheme in app_theme.dart
Button style? → Edit SacredButton in design_system.dart

---

## ✅ What's Included

**4 Screen Files**
- landing_page.dart
- onboarding_carousel.dart
- splash_screen.dart (updated)
- home_screen_new.dart

**5 Components**
- SacredButton
- SpiritualCard
- SacredHeaderSection
- ProductShowcaseCard
- MandalaBanner

**4 Documentation Files**
- DESIGN_GUIDE.md
- UI_MOCKUPS.md
- IMPLEMENTATION_SUMMARY.md
- DESIGN_REFERENCE_CARD.txt

---

## 🎉 Ready to Go!

All files are production-ready and fully documented. 
Follow the Quick Start above to integrate immediately.

For detailed specifications, see DESIGN_GUIDE.md
For visual examples, see UI_MOCKUPS.md
For integration steps, see IMPLEMENTATION_SUMMARY.md

**Happy coding! ✨**

---

*Last Updated: June 8, 2026*
*Version: 1.0*
*Framework: Flutter 3.9.2+*
*Status: Production Ready ✅*
