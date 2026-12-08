---
name: ChefBuddy Minimalist Kitchen
colors:
  surface: '#FFFFFF'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#584237'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#8c7164'
  outline-variant: '#e0c0b1'
  surface-tint: '#9d4300'
  primary: '#9d4300'
  on-primary: '#ffffff'
  primary-container: '#f97316'
  on-primary-container: '#582200'
  inverse-primary: '#ffb690'
  secondary: '#625e58'
  on-secondary: '#ffffff'
  secondary-container: '#e5dfd7'
  on-secondary-container: '#66625c'
  tertiary: '#555f6f'
  on-tertiary: '#ffffff'
  tertiary-container: '#919bad'
  on-tertiary-container: '#293341'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbca'
  primary-fixed-dim: '#ffb690'
  on-primary-fixed: '#341100'
  on-primary-fixed-variant: '#783200'
  secondary-fixed: '#e8e1da'
  secondary-fixed-dim: '#ccc6be'
  on-secondary-fixed: '#1e1b17'
  on-secondary-fixed-variant: '#4a4641'
  tertiary-fixed: '#d9e3f6'
  tertiary-fixed-dim: '#bdc7d9'
  on-tertiary-fixed: '#121c2a'
  on-tertiary-fixed-variant: '#3d4756'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
  border: '#E5E7EB'
  success: '#22C55E'
  panic-red: '#EF4444'
  panic-amber: '#F59E0B'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-sm:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 30px
  body-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  label-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  label-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  cooking-step-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  container-max: 1200px
  gutter: 24px
---

## Brand & Style

The design system is built on a philosophy of "Culinary Calm." It bridges the gap between **Airbnb’s warmth**, **Linear’s functional precision**, and **Apple’s effortless clarity**. The brand personality is friendly, encouraging, and beginner-first, designed specifically to lower the cognitive load of novice cooks.

The visual style is **Premium Minimalism**. It uses generous whitespace to prevent "kitchen panic" and features large-scale interactive elements for easy use in a messy cooking environment. The interface feels tactile yet digital, utilizing high-quality typography and soft, expansive surfaces to create a supportive environment.

Key style characteristics:
- **Calm surfaces:** Heavy use of off-white and cream to reduce glare.
- **Precision details:** Thin borders and subtle shadows for a "pro-tool" feel.
- **Friendly Geometry:** Large radii that feel safe and approachable.

## Colors

The palette is anchored by a vibrant **Culinay Orange** (#F97316), designed to stimulate appetite and signify energy. This is balanced by a **Soft Cream** background (#FFF8F0) which provides a warmer, more sophisticated feel than a sterile pure white.

**Color Modes:**
- **Standard Mode:** High-contrast charcoal text on cream/white surfaces for maximum legibility.
- **Cooking Mode:** Increases the saturation of the Primary color to draw focus to active steps.
- **Panic Mode:** Utilizes a specialized "reassurance" palette of ambers and soft reds. It avoids harsh, alarming tones in favor of "supportive warnings" that encourage the user to stay calm while fixing a mistake.

The `named_colors` include functional tokens for success states and a hierarchy of border tones to maintain the minimalist structure without adding visual noise.

## Typography

This design system uses **Inter** exclusively to ensure maximum legibility and a systematic, modern feel. The scale is intentionally oversized to accommodate "Kitchen UX"—where a user might be viewing a screen from two or three feet away while handling utensils.

- **Headlines:** Use tighter letter spacing and heavier weights to create a strong visual anchor.
- **Body Text:** Scaled to 18px and 20px for high readability under various lighting conditions.
- **Cooking Mode:** Employs `cooking-step-mobile` (32px) for step-by-step instructions, ensuring the user never has to squint.
- **Hierarchy:** Strict adherence to font weight (600 for headers, 400 for body) ensures that even dense recipe lists remain scannable.

## Layout & Spacing

The design system utilizes a **12-column fixed grid** for desktop, centered within a 1440px viewport. The layout philosophy is "one primary focus," especially in the AI Planner and Cooking Mode flows.

**Spacing Rhythm:**
- A strict 8px linear scale ensures consistent alignment.
- **Generous Padding:** Cards and containers use `lg` (24px) or `xl` (32px) internal padding to create a sense of luxury and breathability.
- **Cooking Mode Layout:** A specialized "No-Scroll" layout that centers a single instruction vertically and horizontally, utilizing `3xl` (64px) margins to prevent accidental touches near screen edges.

**Breakpoints:**
- Desktop: 1024px+ (12 columns)
- Tablet: 768px - 1023px (8 columns, increased gutter)
- Mobile: Under 767px (4 columns, reduced margins)

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Ambient Shadows**. This design system avoids harsh blacks in shadows, opting for tinted umbras that match the warm palette.

- **Level 1 (Cards/Inputs):** Uses a very soft, diffused shadow (0px 4px 20px rgba(31, 41, 55, 0.04)) to lift elements slightly off the cream background.
- **Level 2 (Dropdowns/Hover States):** A more defined shadow to indicate interactivity and temporary state.
- **Level 3 (Modals/Panic Panel):** High elevation with a backdrop blur (12px) to dim the background and force focus on the urgent content.

Surfaces use subtle 1px borders in `border` (#E5E7EB) to maintain definition when shadows are too subtle to distinguish layers.

## Shapes

The shape language is defined by "The Friendly Radius." Every element is significantly rounded to feel soft and approachable, echoing the organic shapes found in a kitchen.

- **Base Radius:** 12px for small components like buttons and inputs.
- **Container Radius:** 20px (Large) for cards and ingredient lists.
- **Feature Radius:** 24px (Extra Large) for modals and the "Cooking Mode" container.
- **Pill Shapes:** Used exclusively for status chips (e.g., "Easy", "20 mins") to differentiate them from actionable buttons.

## Components

### Buttons
- **Primary:** Solid `#F97316` with white text. 12px radius. 16px Medium font.
- **Secondary:** White surface with `#F97316` border.
- **Panic Button:** Large, high-contrast button that triggers the specialized Panic Mode overlay.

### Cards
All cards feature a 20px radius and a Level 1 shadow.
- **Recipe Card:** Includes a large image area, price tag, and "time to cook" badge.
- **Cooking Step Card:** Centered, high-readability typography with a progress bar at the top.

### Input Fields
12px radius with a `border` (#E5E7EB) that shifts to `primary` (#F97316) on focus. Includes integrated "leading icons" from Lucide for context (e.g., Search, Mic).

### Specialized Components
- **Panic Panel:** A full-screen or half-screen modal using `panic-amber` as an accent to provide calm, step-by-step recovery instructions.
- **Progress Indicator:** A thick, rounded bar (8px height) using the Primary orange to track cooking completion.
- **Voice Button:** A pulsating, circular button used in Cooking Mode to indicate the AI is listening.