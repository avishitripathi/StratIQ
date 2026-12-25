# <img src="docs/logo.svg" alt="StratIQ logo" width="36" height="36" align="center" /> StratIQ

**A market research and competitor intelligence workspace for comparing pricing and features, spotting gaps and exporting strategic reports.**

<!-- Add your live link once deployed: [Live Demo](https://your-url) • -->
[GitHub](https://github.com/avishitripathi/StratIQ)

---

## 📸 Preview

| Sign Up | Overview | Competitors |
|---------|----------|-------------|
| ![Sign Up](docs/screenshots/signup.png) | ![Overview](docs/screenshots/overview.png) | ![Competitors](docs/screenshots/competitors.png) |

| Market Insights | Reports |
|-----------------|---------|
| ![Market Insights](docs/screenshots/insights.png) | ![Reports](docs/screenshots/reports.png) |

---

## ✨ Overview

StratIQ brings competitor tracking, market analysis and reporting into one private workspace:

- 🏢 Competitor records with pricing, free plan, features and target audience
- ⚖️ Side-by-side comparison of selected competitors
- 📊 Pricing and feature coverage analytics
- 💡 Feature gaps and rule-based recommendations
- 📄 Saved report snapshots with PDF and CSV export
- 🔐 Separate, private data for each account

**Track → Compare → Analyse → Report**

---

## 🌟 Key Features

### 🏠 Overview
A summary of the selected market, with highlights on features, pricing and gaps.

### 🏢 Competitors
- Add, edit, delete and search competitors
- Select competitors to compare them side by side
- Load an illustrative starter set to try the app quickly

### 📊 Market Insights
- Average, lowest and highest starting price
- Feature coverage against an industry benchmark
- Common and uncommon features across your competitors
- Prioritised recommendations

### 📄 Reports
- Save a snapshot of the current market
- Preview, download (PDF or CSV) and delete reports

### 🗂️ Supported Markets
Project Management Software, CRM Software and Team Productivity Tools.

> Starter competitors and some benchmark gap lists are illustrative sample data, not live market research.

---

## 🏗️ Architecture

```text
                 ┌──────────────────────────┐
                 │   React + Vite Frontend  │
                 └──────┬────────────┬──────┘
                        │            │
                        │            ▼
                        │   ┌──────────────────┐
                        │   │   Express API    │
                        │   │ Token check · Zod│
                        │   │    Analytics     │
                        │   └──────────────────┘
                        ▼
                 ┌──────────────────────────┐
                 │         Firebase         │
                 │    Auth · Firestore      │
                 └──────────────────────────┘
```

| Endpoint | Purpose | Sign-in |
|----------|---------|---------|
| `GET /api/health` | Health check | No |
| `GET /api/auth/me` | Current user | Yes |
| `GET /api/industries` | Market catalog | Yes |
| `POST /api/competitors/validate` | Validate and normalise a competitor | Yes |
| `POST /api/analytics/insights` | Market insights | Yes |
| `POST /api/analytics/compare` | Compare competitors | Yes |
| `POST /api/reports/build` | Build a report snapshot | Yes |

---

## 🧰 Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 | User interface |
| TypeScript | Type-safe development |
| Vite | Frontend build tool |
| Tailwind CSS 4 | Styling |
| Express | Backend API |
| Firebase Authentication | Email/password and Google sign-in |
| Cloud Firestore | Database |
| Zod | API input validation |
| Lucide React | Icons |

---

## 🔐 Engineering Highlights

- **Firestore security rules:** default deny, and users can only access their own data.
- **Verified writes:** saving data requires a verified email address.
- **Protected API:** the server verifies the Firebase ID token.
- **Validated input:** Zod checks API request bodies.
- **Immutable reports:** saved snapshots cannot be edited.

---

## 📂 Project Structure

```text
StratIQ/
├── src/
│   ├── components/     # Auth screen, sidebar and dashboard pages
│   ├── contexts/       # Authentication context
│   ├── services/       # API and Firestore calls
│   ├── lib/            # Firebase client
│   ├── data/           # Market data and formatting helpers
│   ├── utils/          # PDF and CSV export
│   └── App.tsx
├── server/
│   ├── config/         # Firebase Admin
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth and validation
│   ├── routes/         # API routes
│   └── services/       # Analytics and industry catalog
├── server.ts           # Express API + Vite dev middleware
├── firestore.rules     # Database security rules
└── firebase-applet-config.json
```

---

## ⚙️ Getting Started

**Prerequisites:** Node.js 22 and a Firebase project.

### 1. Clone and install

```bash
git clone https://github.com/avishitripathi/StratIQ.git
cd StratIQ
npm install
```

### 2. Set up Firebase

1. Enable **Email/Password** and **Google** under Authentication → Sign-in method
2. Create a Firestore database
3. Put your web app config in `firebase-applet-config.json`, including `firestoreDatabaseId` (use `(default)` for the default database)
4. Publish `firestore.rules` to that database

### 3. Configure environment variables (optional)

Create a `.env` file if you want to change the defaults:

```env
PORT=3000
NODE_ENV=development
```

### 4. Start the app

```bash
npm run dev
```

Open http://localhost:3000

---

## 🧪 Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build the frontend |
| `npm start` | Start the server (set `NODE_ENV=production` for production) |
| `npm run preview` | Preview the built frontend (without the API) |
| `npm run lint` | TypeScript type check |

---

## 🚀 Deployment

Run `npm run build`, then `npm start` with `NODE_ENV=production` on any Node host. The Express server serves both the API and the built frontend. Add your domain to Firebase Authentication → Authorized domains.

---

## 🗺️ Roadmap

- 🤖 AI-generated market insights
- 🌐 More industries
- ⏱️ API rate limiting
- 🧪 Automated tests and CI

---

## 👩‍💻 Author

**Avishi Tripathi**
GitHub: [@avishitripathi](https://github.com/avishitripathi)

---

## ⭐ Support

If you like StratIQ, consider giving the repository a ⭐.