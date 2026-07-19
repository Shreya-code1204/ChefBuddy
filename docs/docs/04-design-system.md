
# 04-design-system.md

# ChefBuddy Design System

Version: 1.0 (Desktop-first MVP)

## Purpose
Defines the visual language, reusable UI components, spacing, typography, colors, icons, animations and UX principles.

---

# Brand Personality

ChefBuddy should feel:
- Friendly
- Calm
- Helpful
- Encouraging
- Beginner-first
- Modern
- Clean

Never feel robotic or intimidating.

---

# Brand Voice

Use supportive language.

Good:
"Great! Let's cook together."

"That's a common mistake. Here's how to fix it."

Avoid:
"You did this wrong."

---

# Color Palette

Primary
- Orange #F97316

Background
- Cream #FFF8F0

Surface
- White #FFFFFF

Text Primary
- Charcoal #1F2937

Text Secondary
- Gray #6B7280

Success
- Green #22C55E

Warning
- Amber #F59E0B

Error
- Red #EF4444

Border
- Gray #E5E7EB

---

# Typography

Font Family:
- Inter

Headings:
H1 48px
H2 36px
H3 28px
H4 24px

Body:
18px

Small:
14px

Button:
16px Medium

---

# Spacing

Use an 8px spacing system.

4,8,16,24,32,40,48,64,80,96

---

# Border Radius

Buttons: 12px
Cards: 20px
Inputs: 12px
Modals: 24px

---

# Shadows

Small:
Cards

Medium:
Dropdowns

Large:
Dialogs

Use subtle shadows only.

---

# Grid

Desktop:
12-column grid
Max width: 1440px
Content width: 1200px

---

# Icons

Library:
Lucide React

Common Icons:
ChefHat
Search
Mic
Clock
Settings
Heart
Bookmark
ShoppingCart
AlertCircle
Play
Pause
Volume2

---

# Buttons

Primary
Orange background

Secondary
White with orange border

Ghost
Transparent

Danger
Red

Disabled
Gray

Loading
Spinner + disabled

---

# Inputs

Support:
Placeholder
Error
Helper text
Leading icons

---

# Cards

Recipe Card
Feature Card
Ingredient Card
Cooking Step Card
Quick Action Card

All cards:
Rounded
Soft shadow
16-24px padding

---

# Navigation

Top Navbar:
Logo
Saved Recipes
Settings

Footer:
Links
Version
GitHub

---

# Animations

Library:
Framer Motion

Hover:
Scale 1.02

Button Press:
Scale 0.98

Page Transition:
Fade

Cooking Step:
Slide

Recipe Generated:
Fade + slight upward motion

---

# Loading States

Skeleton loaders

Spinner

Progress indicator

---

# Empty States

Friendly illustration

Helpful message

Primary CTA

---

# Error States

Clear explanation

Retry button

Never blame user

---

# Accessibility

Keyboard navigation

Visible focus

High contrast

Semantic HTML

Minimum touch targets

---

# Cooking Mode Rules

Display one instruction only.

Always show:
Progress
Next
Previous
Timer
Voice
Explain
Panic

No scrolling required.

---

# Component Inventory

Layout
- Navbar
- Footer
- Sidebar (future)

Common
- Button
- Input
- TextArea
- Badge
- Avatar
- Modal
- Toast
- Spinner
- ProgressBar

Recipe
- RecipeCard
- IngredientList
- MeasurementCard
- ShoppingList
- Checklist

Cooking
- CookingStep
- Timer
- VoiceButton
- ExplainButton
- PanicPanel

Settings
- PreferenceCard
- Toggle
- Select

---

# Responsive Strategy

Desktop-first MVP

Tablet support

Mobile later

---

# UX Principles

One primary action per screen.

Avoid information overload.

Use progressive disclosure.

Ask one AI question at a time.

Large readable typography for kitchen use.

---

# Design Tokens

Primary: orange-500
Success: green-500
Warning: amber-500
Error: red-500
Radius: xl
Spacing Base: 8px

This design system is the single source of truth for every UI built in ChefBuddy.
