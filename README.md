# RecipeHub – Recipe Sharing & Meal Planner 🍳📅

A complete fullstack web application for discovering recipes, sharing your own culinary creations, saving favourites, planning weekly meals, auto-generating grocery lists, and admin moderation.

---

## 🛠️ Tech Stack & Libraries Used

### Backend
- **Express.js**: Fast, minimalist REST API server
- **Mongoose**: Schemas, models, relationships, and **aggregation pipelines** for calculating real-time average ratings
- **MongoDB**: Connection to local MongoDB (`mongodb://127.0.0.1:27017/recipe_hub`) with seamless fallback
- **dotenv**: Environment configuration
- **bcrypt / bcryptjs**: Secure password hashing with salt rounds
- **jsonwebtoken (JWT)**: Stateless authentication tokens for protected routes
- **cors**: Cross-Origin Resource Sharing

### Frontend
- **React 19**: Component-driven reactive user interface
- **react-router-dom v7**: Client-side single page app routing
- **Context API**: Global state management (`AuthContext`, `MealPlanContext`)
- **Fetch API**: Centralized HTTP client wrapper with automated Bearer token injection
- **Lucide React**: Clean icons for culinary categories, stars, clocks, and calendars

---

## 📁 Main MongoDB Collections

1. **User**: `name`, `email`, `password` (hashed), `role` (`'user'` | `'admin'`), `avatar`, `bio`, `savedRecipes`
2. **Recipe**: `title`, `description`, `category`, `cuisine`, `prepTime`, `cookTime`, `servings`, `difficulty`, `imageUrl`, `ingredients`, `steps`, `author`, `likes`, `averageRating`, `ratingsCount`, `isReported`, `reportReason`
3. **Comment**: `recipe` (ref), `user` (ref), `rating` (1–5), `comment`. Runs Mongoose aggregation pipeline `$group` & `$avg` on post-save to compute the recipe's average rating.
4. **MealPlan**: `user` (ref), `weekStartDate`, `days` (Monday through Sunday) with slots: `Breakfast`, `Lunch`, `Dinner`, `Snack`.

---

## 🚀 Quick Start Guide

### 1. MongoDB Setup
Make sure your local MongoDB server is running.
- If you have MongoDB installed as a Windows service, it runs automatically on port `27017`.
- If starting manually, run in your terminal:
  ```powershell
  mongod
  ```
- You can inspect your database anytime in **MongoDB Compass** by connecting to:
  ```
  mongodb://localhost:27017
  ```
- Database Name: `recipe_hub`

### 2. Start the Backend Server
In the `server` directory:
```powershell
cd server
npm run dev
```
Backend runs at: **http://localhost:5000**

### 3. Start the React Frontend
In a separate terminal, inside the `client` directory:
```powershell
cd client
npm run dev
```
Frontend runs at: **http://localhost:5173**

---

## 👤 Pre-configured Demo Accounts (1-Click Login Available)

On the Login screen, click any of the 1-click quick login buttons:
- **Regular User (Alex Johnson)**: `alex@recipehub.com` / `Password123!`
- **Chef Contributor (Isabella Rossi)**: `chef@recipehub.com` / `Password123!`
- **Administrator (Moderator)**: `admin@recipehub.com` / `Admin123!`

---

## ✨ Features Included

- **Recipe Discovery & Search**: Filter by Category (Breakfast, Lunch, Dinner, Dessert, etc.), Cuisine, Difficulty, or Search by keyword/ingredient with pagination.
- **Dynamic Servings Calculator**: Adjust servings on any recipe page to automatically scale ingredient quantities!
- **Interactive Prep & Steps**: Check off ingredients as you prepare, and mark steps done as you cook.
- **Ratings & Reviews**: Post star ratings and comments with instant Mongoose aggregation updates.
- **Weekly Meal Planner**: 7-day grid with 4 daily meal slots (Breakfast, Lunch, Dinner, Snack).
- **Automated Grocery List**: Aggregates all ingredients across all planned meals for the week with printable checklist.
- **Admin Moderation**: Users can flag recipes for review; Admins can access `/admin` to review reported recipes, dismiss reports, or delete recipes.
