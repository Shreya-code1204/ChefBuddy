# ChefBuddy PRD (Product Requirements Document)

> Version: 1.0 (MVP)
> Status: Draft
> Product: ChefBuddy
> Tagline: Cook with Confidence.

# 1. Executive Summary

ChefBuddy is an AI-powered cooking coach designed for beginners, college students, hostel residents, and busy professionals. Unlike traditional recipe websites or AI chatbots, ChefBuddy guides users throughout the cooking journey with personalized recipes, ingredient scaling, utensil-based measurements, interactive step-by-step cooking, voice guidance, and real-time recovery from cooking mistakes.

The primary objective is to reduce cooking anxiety and help users successfully prepare meals without needing prior cooking experience.

---

# 2. Problem Statement

Current solutions have major gaps:

- Recipes assume fixed serving sizes.
- Measurements use cups/grams that many beginners cannot measure.
- Recipe videos are difficult to follow while cooking.
- AI chatbots return text but do not guide the cooking process.
- Beginners panic when something goes wrong.

ChefBuddy solves these by becoming an intelligent cooking companion.

---

# 3. Vision

Build the world's most beginner-friendly AI cooking coach that helps anyone cook confidently.

---

# 4. Target Audience

Primary:
- College students
- Hostel students
- Young professionals
- Beginners living away from home

Secondary:
- Families
- Newly married couples
- International students
- Home cooks

---

# 5. Core Product Philosophy

ChefBuddy is NOT:
- A chatbot
- A recipe website
- A grocery delivery app

ChefBuddy IS:
- A cooking coach
- A kitchen assistant
- A confidence builder
- A learning platform

---

# 6. User Pain Points

- I don't know what to cook.
- I have only a few ingredients.
- I don't know measurements.
- I don't have measuring cups.
- I panic while cooking.
- I don't know cooking terminology.
- I don't know how much to cook for multiple people.
- I don't know ingredient substitutes.

---

# 7. Goals

User Goals:
- Cook confidently.
- Learn cooking.
- Save time.
- Avoid mistakes.

Business Goals:
- High user retention.
- Community recipe platform.
- Expand recipe database.

---

# 8. MVP Features

## AI Recipe Discovery

Users can type naturally:

"I have paneer and tomatoes."

"Suggest dinner under ₹300."

"I want Alfredo Pasta."

"I only have 20 minutes."

## Smart Follow-up Questions

Only ask when necessary:
- Number of people
- Time available
- Budget
- Occasion
- Cuisine
- Spice level
- Skill level

## Smart Recipe Personalization

Adjust recipes based on:
- Servings
- Time
- Budget
- Kitchen utensils
- Preferences
- Pantry ingredients

## Recipe Overview

Shows:
- Cooking time
- Difficulty
- Ingredients
- Utensil-based measurements
- Shopping list
- Missing ingredients
- Before-you-start checklist

## Interactive Cooking Mode

- One instruction per screen
- Progress indicator
- Voice narration
- Timer
- Explain button
- Panic button
- Previous/Next navigation

## Panic Mode

Examples:
- Too much salt
- Burnt food
- Watery gravy
- Thick sauce
- Overcooked vegetables

AI gives calm recovery advice.

## Pantry Mode

User enters available ingredients.

ChefBuddy suggests recipes.

## Cooking Dictionary

Explains terms like:
- Saute
- Simmer
- Fold
- Julienne
- Whisk

## Kitchen Profile

Stores:
- Available utensils
- Spice preference
- Favorite cuisines
- Dietary restrictions
- Default serving size

---

# 9. Future Features

- Community recipes
- Regional recipe submission
- AI moderation
- Recipe ratings
- Recipe reviews
- Recipe videos
- Meal planner
- AI photo analysis
- Nutrition
- Grocery integration

---

# 10. Community Recipes

Users can upload regional recipes.

Workflow:

User -> AI formatting -> Admin review -> Published

Each recipe stores:
- Region
- Cuisine
- Author
- Story
- Difficulty
- Verification status

---

# 11. Information Architecture

Landing Page

↓

Home Dashboard

↓

AI Planner

↓

Recipe Overview

↓

Checklist

↓

Cooking Mode

↓

Recipe Complete

Persistent:
- Panic Mode
- Kitchen Settings
- Saved Recipes
- Cooking Dictionary

---

# 12. User Flows

Flow 1:
Landing -> Search -> AI Questions -> Recipe -> Cook

Flow 2:
Landing -> Pantry -> Suggested Recipes -> Cook

Flow 3:
Cooking -> Panic -> Recovery -> Continue

Flow 4:
Recipe -> Missing Ingredient -> Substitute -> Updated Recipe

---

# 13. Design Principles

- Friendly
- Calm
- Beginner-first
- One primary action per screen
- Large buttons
- Minimal clutter
- Lots of whitespace

Cooking mode must never resemble a chatbot.

---

# 14. Brand Guidelines

Primary: Warm Orange

Background: Soft Cream

Success: Green

Error: Soft Red

Font: Inter

Icons: Lucide React

Animations:
- Smooth
- Minimal
- Purposeful

---

# 15. Technology Stack

Frontend:
- React
- Vite
- Tailwind CSS
- React Router
- Framer Motion
- Lucide React

Backend:
- Node.js
- Express

Database:
- Supabase

Authentication:
- Supabase Auth

AI:
- Gemini API (MVP)

Deployment:
- Vercel
- Render

---

# 16. Suggested Folder Structure

frontend/
backend/
docs/
assets/

---

# 17. Engineering Roadmap

Phase 1
Planning

Phase 2
Setup

Phase 3
Design System

Phase 4
Landing Page

Phase 5
AI Prototype

Phase 6
Dashboard

Phase 7
Planner

Phase 8
Recipe Overview

Phase 9
Cooking Mode

Phase 10
Backend

Phase 11
Testing

Phase 12
Deployment

---

# 18. Functional Requirements

FR-1 User can search naturally.

FR-2 AI asks only missing questions.

FR-3 Recipes scale automatically.

FR-4 Measurements convert to available utensils.

FR-5 Cooking mode displays one step at a time.

FR-6 Panic Mode is available during cooking.

FR-7 User can save recipes.

FR-8 Kitchen profile personalizes future sessions.

---

# 19. Non-Functional Requirements

- Fast loading
- Mobile responsive later (desktop-first MVP)
- Accessible
- Secure API keys
- Clean modular code
- Reusable components

---

# 20. Version 1 Scope

Included:
- Landing Page
- Dashboard
- AI Planner
- Recipe Overview
- Interactive Cooking
- Panic Mode
- Kitchen Settings
- Saved Recipes

Excluded:
- Grocery delivery
- Nutrition
- Social feed
- Smart kitchen devices
- AI image recognition

---

# 21. Success Metrics

A user should be able to:
- Generate a recipe
- Understand it
- Cook successfully
- Recover from mistakes
- Finish without leaving the app

---

# 22. AI Context (For AI Coding Assistants)

ChefBuddy is not a chatbot. It is an AI cooking coach.

Always prioritize:
- Simplicity
- Beginner-friendly UX
- One task at a time
- Calm, encouraging language
- Reusable React components
- Structured JSON responses from AI
- Desktop-first responsive architecture

When generating code:
- Keep components modular.
- Use Tailwind CSS.
- Avoid duplicate UI.
- Separate business logic from presentation.
- Build reusable components before pages.

End of PRD.
