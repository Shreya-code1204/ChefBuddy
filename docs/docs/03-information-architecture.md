
# 03-information-architecture.md

# ChefBuddy Information Architecture

Version: 1.0 (Desktop-first MVP)

---

# Purpose

This document defines:
- Product navigation
- Website flow
- User journeys
- Screen hierarchy
- Folder & file structure
- Technical architecture
- Technology stack
- Engineering conventions

This is the reference document for frontend and backend development.

---

# Product Structure

```
Landing Page
    |
    v
Home Dashboard
    |
    +-------------------------------+
    |                               |
    v                               v
AI Planner                    Kitchen Settings
    |
    v
Recipe Overview
    |
    v
Before You Start Checklist
    |
    v
Interactive Cooking Mode
    |
    +-----------+-------------------+
    |           |                   |
    v           v                   v
Explain     Panic Mode         Timer/Voice
    |
    v
Recipe Complete
    |
    +-----------------------------+
    |                             |
    v                             v
Save Recipe                 Back to Dashboard
```

Persistent features:
- Navbar
- Saved Recipes
- Cooking Dictionary
- Kitchen Settings

---

# Website Navigation

## Public
- Landing
- Login (future)
- FAQ

## Authenticated / Guest
- Dashboard
- AI Planner
- Recipe Overview
- Cooking Mode
- Saved Recipes
- Kitchen Settings

---

# User Flow

## Flow 1 - Knows dish
Landing → Dashboard → "I want pasta" → AI Questions → Recipe → Checklist → Cooking → Complete

## Flow 2 - Pantry
Landing → Dashboard → "I have paneer & tomato" → Suggestions → Recipe → Cook

## Flow 3 - Occasion
Dashboard → Occasion → AI Menu Suggestions → Recipe

## Flow 4 - Panic
Cooking → Panic → AI Recovery → Continue Cooking

## Flow 5 - Missing Ingredient
Recipe → Substitute Ingredient → Updated Recipe

---

# Frontend Architecture

Presentation
├── Pages
├── Components
├── Layouts
├── Hooks
├── Services
├── Context
├── Utils

Business logic stays in services/hooks, not components.

---

# Recommended Folder Structure

```
frontend/
└── src/
    ├── assets/
    │   ├── icons/
    │   ├── images/
    │   └── fonts/
    ├── components/
    │   ├── common/
    │   ├── cooking/
    │   ├── recipe/
    │   ├── forms/
    │   └── layout/
    ├── pages/
    │   ├── Landing/
    │   ├── Dashboard/
    │   ├── Planner/
    │   ├── RecipeOverview/
    │   ├── CookingMode/
    │   ├── SavedRecipes/
    │   └── Settings/
    ├── layouts/
    ├── hooks/
    ├── services/
    │   ├── api.js
    │   ├── recipeService.js
    │   ├── aiService.js
    │   └── settingsService.js
    ├── context/
    ├── utils/
    ├── constants/
    ├── styles/
    ├── App.jsx
    └── main.jsx

backend/
├── controllers/
├── routes/
├── services/
├── middleware/
├── prompts/
├── validators/
├── config/
├── utils/
├── app.js
└── server.js

docs/
assets/
```

---

# Component Hierarchy

App
└── MainLayout
    ├── Navbar
    ├── Page
    └── Footer

Cooking Mode
├── ProgressBar
├── CookingStep
├── Timer
├── VoiceButton
├── ExplainButton
├── PanicButton

Recipe Overview
├── Hero
├── Ingredients
├── Measurements
├── Shopping List
├── Checklist

---

# Tech Stack

Frontend
- React 19
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion
- Lucide React

Backend
- Node.js
- Express

Database
- Supabase

Authentication
- Supabase Auth

AI
- Gemini API

Deployment
- Vercel (Frontend)
- Render (Backend)
- Supabase Cloud

Version Control
- Git
- GitHub

Design
- Figma

IDE
- Antigravity

---

# Design Rules

- Desktop-first
- Responsive architecture
- Component reuse
- One primary action per screen
- Minimal cognitive load
- Friendly AI tone

---

# Naming Conventions

Components: PascalCase
Hooks: useSomething
Utilities: camelCase
Constants: UPPER_SNAKE_CASE where applicable

---

# Future Expansion

- Community recipes
- Regional recipe map
- AI image recognition
- Mobile app
- Nutrition
- Meal planner

This architecture is designed so future features can be added without major restructuring.
