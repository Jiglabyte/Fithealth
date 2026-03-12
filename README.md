# FitHealth 🌿

**AI-powered health and weight management application**

FitHealth helps users track calories, understand their nutrition, and achieve sustainable weight loss goals through food photo recognition, personalized health plans, and progress analytics.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Tailwind CSS, Zustand, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcrypt |

---

## Features

- **Smart Calorie Tracker** — Manual food logging with searchable nutrition database
- **AI Meal Recognition** — Upload food photos for instant calorie/macro estimation *(coming soon)*
- **Personalized Weight Loss Planner** — BMI, BMR, and TDEE calculations
- **Goal Tracking** — Set targets, track progress with visual charts
- **Health Dashboard** — Daily calorie intake vs target, macro breakdown
- **Progress Analytics** — Weight trends, calorie history, macro balance charts
- **Dark Mode** — Full light/dark theme support
- **Onboarding Flow** — Guided profile setup for personalized recommendations

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repo
git clone <repo-url>
cd Fithealth

# Install all dependencies
npm run install:all

# Set up environment variables
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret
```

### Development

```bash
# Run both frontend and backend concurrently
npm run dev

# Or run separately:
npm run server   # Backend on port 5000
npm run client   # Frontend on port 3000
```

### Build for Production

```bash
npm run build
```

---

## Project Structure

```
Fithealth/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand state management
│   │   └── utils/          # API client, helpers
│   └── public/
├── server/                 # Express backend
│   ├── config/             # Database config
│   ├── middleware/         # Auth middleware
│   ├── models/             # Mongoose schemas
│   └── routes/             # API routes
└── package.json            # Root scripts
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/users/stats` | Get BMR/TDEE/BMI |
| GET | `/api/meals` | Get meals |
| POST | `/api/meals` | Log a meal |
| GET | `/api/meals/daily-summary` | Get daily calorie summary |
| GET | `/api/weight` | Get weight logs |
| POST | `/api/weight` | Log weight |
| GET | `/api/goals/active` | Get active goal |
| POST | `/api/goals` | Create goal |
| GET | `/api/nutrition/search` | Search food database |

---

## Data Models

### User
- name, email, password_hash (bcrypt)
- age, height, weight, gender
- activity_level, health_goals, target_weight
- BMR/TDEE calculated server-side

### Meal
- user_id, meal_type (breakfast/lunch/dinner/snack)
- food_items (array with macros)
- total_calories, macros (auto-calculated)
- ai_analyzed, ai_confidence

### WeightLog
- user_id, weight, notes, recorded_at

### Goal
- user_id, target_weight, start_weight
- weekly_goal, daily_calorie_target
- projected_completion (auto-calculated)

---

## Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fithealth
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## License

MIT
