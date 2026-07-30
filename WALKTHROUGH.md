# 🛠️ CareerForge — Complete Project Walkthrough

> A beginner-friendly, file-by-file explanation of **everything** in the project.

---

## 1. What Is CareerForge?

CareerForge is an **AI-powered career preparation suite** with two core tools:

1. **AI Interview Planner** — Paste a job description + upload your resume → AI generates a match score, practice questions, skill gaps, and a preparation roadmap.
2. **ATS Resume Builder** — Fill in your resume details → AI rewrites and optimizes them into a professional, ATS-friendly LaTeX resume you can edit, compile, and export.

It also has a **Dashboard** for analytics and a **History** page to revisit past reports/resumes.

---

## 2. High-Level Architecture

```
┌─────────────────────┐       ┌──────────────────────────────┐
│   Frontend (React)  │       │     Backend (Express.js)     │
│   Vite · Port 5173  │──────▶│     Node.js · Port 3000      │
│   TailwindCSS       │ Axios │                              │
│   React Router      │  +    │  ┌────────────────────────┐  │
└─────────────────────┘ JWT   │  │   Gemini AI Service    │  │
                       Cookie │  │   (gemini-2.5-flash)   │  │
                              │  └────────────────────────┘  │
                              │              │               │
                              │              ▼               │
                              │     ┌────────────────┐       │
                              │     │    MongoDB      │       │
                              │     │   (Mongoose)    │       │
                              │     └────────────────┘       │
                              └──────────────────────────────┘
```

| Layer | Tech | Purpose |
|-------|------|---------|
| **Frontend** | React 19, Vite, TailwindCSS, Axios, React Router | UI, forms, routing, API calls |
| **Backend** | Node.js, Express, Multer, pdf-parse, bcryptjs, jsonwebtoken | REST API, auth, file upload, AI orchestration |
| **AI** | Google Gemini 2.5 Flash (`@google/genai`) | Structured JSON generation for reports & resumes |
| **Database** | MongoDB + Mongoose | Users, interview reports, resumes |
| **DevOps** | Docker, Docker Compose, Render (prod) | Containerized deployment |

---

## 3. Project File Structure

```
Careerforge/
├── package.json                  # Root: runs both frontend+backend via concurrently
├── docker-compose.yml            # Docker orchestration
│
├── Backend/
│   ├── server.js                 # Entry point: loads .env, connects DB, starts Express
│   ├── Dockerfile
│   └── src/
│       ├── app.js                # Express app: CORS, middleware, route mounting
│       ├── config/
│       │   └── db.js             # MongoDB connection + data migrations
│       ├── models/
│       │   ├── user.model.js     # User schema (username, email, password)
│       │   ├── blacklist.model.js# Blacklisted JWT tokens
│       │   ├── interviewreport.model.js  # Interview report schema
│       │   └── resume.model.js   # Resume schema
│       ├── middlewares/
│       │   ├── auth.middleware.js # JWT verification + blacklist check
│       │   └── file.middleware.js # Multer for PDF upload (3MB max)
│       ├── controllers/
│       │   ├── auth.controller.js      # Register, Login, Logout, GetMe
│       │   ├── interview.controller.js # Generate, Get, GetAll reports
│       │   └── resume.controller.js    # Generate, Get, GetAll resumes
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── interview.routes.js
│       │   └── resume.routes.js
│       └── services/
│           └── ai.service.js     # Gemini AI: prompts, schemas, API calls
│
└── Frontend/
    ├── Dockerfile
    ├── vite.config.js
    └── src/
        ├── main.jsx              # React entry point
        ├── App.jsx               # AuthProvider wrapper + RouterProvider
        ├── app.routes.jsx        # All route definitions
        ├── index.css             # Global styles
        ├── components/
        │   └── Navbar.jsx        # Shared navbar with auth-aware links
        └── features/
            ├── auth/
            │   ├── services/
            │   │   ├── auth.api.js       # Axios calls: register, login, logout, getMe
            │   │   ├── auth.context.js   # createContext()
            │   │   └── auth.context.jsx  # AuthProvider with useEffect → getMe()
            │   ├── hooks/
            │   │   └── use.auth.js       # useAuth() hook: login, register, logout
            │   ├── pages/
            │   │   ├── Login.jsx
            │   │   └── Register.jsx
            │   └── components/
            │       └── Protected.jsx     # Route guard: redirects to /login if no user
            ├── Interview/
            │   ├── Services/
            │   │   └── interview.api.js  # Axios calls for interview endpoints
            │   └── Pages/
            │       ├── Home.jsx          # Main form: JD + resume upload → generate report
            │       ├── Interview.jsx     # View single report (questions, gaps, plan)
            │       ├── Dashboard.jsx     # Stats overview + recent reports
            │       └── ReportsHistory.jsx# Full list of past reports & resumes
            └── Resume/
                ├── Services/
                │   └── resume.api.js     # Axios calls for resume endpoints
                └── Pages/
                    ├── ResumeBuilder.jsx  # Multi-tab form to input resume details
                    └── ResumeView.jsx     # Split-pane: LaTeX editor + live preview
```

---

## 4. How the App Starts

### Running Locally

From the root `package.json`, `npm run dev` uses `concurrently` to start both:

```bash
"dev": "concurrently \"npm run dev --prefix Backend\" \"npm run dev --prefix Frontend\""
```

### Backend Boot Sequence

```
server.js
  │
  ├─ 1. dotenv.config()           — Load environment variables
  ├─ 2. connectToDB()             — From config/db.js
  │     ├─ mongoose.connect()     — Connect to MongoDB
  │     └─ Run UUID migrations    — Backfill UUIDs for old records
  └─ 3. app.listen(3000)          — Start Express server
```

`server.js` loads environment variables, connects to MongoDB, then starts Express on port 3000.

`config/db.js` also runs **migrations** on startup — it finds any old Resume or InterviewReport documents that are missing a `uuid` field and generates one using `crypto.randomUUID()`. This ensures every record has a shareable, URL-friendly ID.

### Express App Setup (`src/app.js`)

Configures:

1. **CORS** — Allows `localhost` and `*.vercel.app` origins with `credentials: true` (so cookies work cross-origin)
2. **JSON body parser** — `express.json()`
3. **Cookie parser** — reads JWT from `req.cookies.token`
4. **Routes** — Mounts 3 routers:
   - `/api/auth` → `auth.routes.js`
   - `/api/interview` → `interview.routes.js`
   - `/api/resume` → `resume.routes.js`

---

## 5. Feature 1: Authentication System

### How It Works (End to End)

```
Browser → Register Form → POST /api/auth/register
                              │
                              ├─ Hash password (bcrypt, 10 rounds)
                              ├─ Create User in MongoDB
                              ├─ Sign JWT (user ID, expires 1 day)
                              ├─ Set cookie "token"
                              └─ Return {user, token}
                                    │
Frontend ← Store token in localStorage + setUser() → Redirect to Home (/)
```

### Backend Files Involved

| File | Role |
|------|------|
| `models/user.model.js` | Mongoose schema: `username` (unique), `email` (unique), `password` |
| `models/blacklist.model.js` | Stores invalidated JWT tokens after logout |
| `controllers/auth.controller.js` | 4 functions: `register`, `login`, `logout`, `getUser` |
| `middlewares/auth.middleware.js` | Extracts JWT from cookie or Authorization header, checks blacklist, verifies token, attaches `req.user` |
| `routes/auth.routes.js` | Maps HTTP methods to controller functions |

### Key Auth Details

- **Password hashing**: `bcrypt.hash(password, 10)` — 10 salt rounds
- **JWT**: `jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" })` — contains only the user's MongoDB ID
- **Dual token transport**: Token is sent as both a **cookie** and in the **response body**. Frontend stores it in `localStorage` too and sends it via `Authorization: Bearer <token>` header (Axios interceptor)
- **Logout**: Adds the token to a `blacklistTokens` MongoDB collection + clears the cookie. The auth middleware checks this collection on every request.
- **Session persistence**: On every page load, `AuthProvider` calls `GET /api/auth/get-me` to re-verify the session

### Frontend Files Involved

| File | Role |
|------|------|
| `auth/services/auth.api.js` | Axios instance + `register()`, `login()`, `logout()`, `getMe()` functions |
| `auth/services/auth.context.jsx` | React Context Provider that calls `getMe()` on mount to restore session |
| `auth/hooks/use.auth.js` | Custom hook exposing `handleLogin`, `handleRegister`, `handleLogout`, `user`, `loading` |
| `auth/components/Protected.jsx` | Route guard: shows spinner while loading, redirects to `/login` if no user, renders children if authenticated |

---

## 6. Feature 2: AI Interview Planner

This is the **core feature**. The user pastes a job description, optionally uploads a resume PDF, and the AI generates a full interview preparation report.

### End-to-End Flow

```
User fills Home.jsx form (JD + PDF + self-description)
    │
    ├─ Build FormData (multipart)
    ├─ interview.api.js → POST /api/interview
    │
    └─ Backend (interview.controller.js):
         ├─ auth.middleware checks JWT ✓
         ├─ multer parses uploaded PDF from memory buffer
         ├─ pdf-parse extracts plain text from PDF
         ├─ ai.service.js → generateInterviewReport()
         │     ├─ Builds structured prompt with resume + JD + self-description
         │     ├─ Sends to Gemini 2.5 Flash with interviewReportSchema
         │     └─ Returns parsed JSON: {matchScore, questions, gaps, plan}
         │
         ├─ normalizeArray() cleans inconsistent AI output
         ├─ Save to MongoDB (interviewReportModel.create())
         └─ Return 201 + {interviewReport}
              │
    Frontend navigates to /interview/{uuid}
```

### The AI Prompt & Schema (`ai.service.js`)

`ai.service.js` defines:

1. **`interviewReportSchema`** (lines 9–122) — A Gemini-native structured schema specifying the exact JSON shape the AI must return:
   - `matchScore` (number 0–100)
   - `technicalQuestions` (array of `{question, intention, answer}`)
   - `behaviouralQuestions` (array of `{question, intention, answer}`)
   - `skillGaps` (array of `{skill, severity: low|medium|high}`)
   - `preparationPlan` (array of `{day, focus, task}`)

2. **`generateInterviewReport()`** function — Builds a detailed prompt injecting the user's resume text, self-description, and job description, then calls:
   ```js
   ai.models.generateContent({
     model: "gemini-2.5-flash",
     contents: prompt,
     config: {
       responseMimeType: "application/json",
       responseSchema: interviewReportSchema,
     },
   });
   ```
   The `responseSchema` forces Gemini to return valid JSON matching the schema exactly.

### The Normalizer (`interview.controller.js`)

Gemini's output can be inconsistent — sometimes returning strings instead of objects, stringified JSON, or backtick-wrapped JSON. The controller has a robust **normalizer system** (lines 18–128):

- `normalizeArray()` — Iterates each item, tries JSON parse, falls back to string parsing
- `normalizeObject()` — Ensures each object has all required fields
- `createObjectFromString()` — Converts plain strings like `"Git"` into `{skill: "Git", severity: "medium"}`

### The Interview Report Model

`interviewreport.model.js` stores the complete report with sub-schemas for each section, a reference to the user, and an auto-generated UUID.

---

## 7. Feature 3: ATS Resume Builder

### End-to-End Flow

```
User fills ResumeBuilder.jsx multi-tab form
    │
    ├─ Cleans empty entries, trims all strings
    ├─ resume.api.js → POST /api/resume/generate (JSON body)
    │
    └─ Backend (resume.controller.js):
         ├─ auth.middleware checks JWT ✓
         ├─ ai.service.js → generateAtsResume()
         │     ├─ Builds detailed ATS optimization prompt
         │     ├─ Includes 6 guidelines (ATS keywords, X-Y-Z formula, layout, escapes)
         │     ├─ Embeds a full LaTeX template (Jake's Resume format)
         │     ├─ Sends to Gemini 2.5 Flash with resumeSchema
         │     └─ Returns: optimized fields + complete latexCode
         │
         ├─ Save to MongoDB (ResumeModel.create())
         └─ Return 201 + {resume}
              │
    Frontend navigates to /resume/{uuid}
```

### The Resume AI Prompt

The `generateAtsResume()` function in `ai.service.js` is more complex. It includes:

1. **6 optimization guidelines** — ATS tailoring, X-Y-Z bullet formula, layout optimization, LaTeX escape rules
2. **Raw resume details** injected as JSON strings
3. **A complete LaTeX template** — The standard Jake's Resume template with custom commands (`\resumeSubheading`, `\resumeProjectHeading`, `\resumeItem`)
4. **`resumeSchema`** (lines 169–300) — Forces AI to return:
   - `atsScoreEstimate`, `atsFeedback`, `suggestedKeywords`
   - All resume sections (personalInfo, skills, experience, projects, education, certifications)
   - **`latexCode`** — The complete, compilable LaTeX source code

### The ResumeView Split-Pane Workspace

`ResumeView.jsx` is the most complex frontend component (~890 lines). It provides:

**Left pane — LaTeX Source Editor:**
- Syntax-highlighted code editor (custom `highlightLatex()` function)
- Uses a clever technique: a transparent `<textarea>` overlaid on a `<pre>` with highlighted HTML
- Copy Code and Download `.tex` buttons

**Right pane — Live Preview + ATS Analytics:**
- **Preview tab**: A real-time LaTeX-to-HTML parser (`parseLatexToHtml()`) that:
  - Extracts the document body between `\begin{document}` and `\end{document}`
  - Parses the header for name, email, phone, location, links
  - Splits sections by `\section{}` commands
  - Parses `\resumeSubheading`, `\resumeProjectHeading`, `\resumeItem` into structured data
  - Renders it as a formatted HTML resume preview
- **ATS tab**: Shows the score estimate, feedback suggestions, and keyword list
- **Compile button**: Re-parses the (potentially edited) LaTeX code and refreshes the preview
- **Print/Export PDF**: Creates a hidden iframe with print-optimized CSS and triggers `window.print()`

---

## 8. Feature 4: Dashboard & History

### Dashboard (`Dashboard.jsx`)

On mount, fetches all interview reports via `GET /api/interview` and computes:
- **Total plans generated**
- **Average match score** across all reports
- **Total skill gaps** and **severity breakdown** (high/medium/low)

Displays 4 stat cards with animated progress bars, a list of the 4 most recent reports, and a skill gaps priority visualization.

### History (`ReportsHistory.jsx`)

Fetches both interview reports AND resumes, displaying them in a unified timeline. Each item is clickable and navigates to its detail view.

---

## 9. Frontend Routing

`app.routes.jsx` defines all routes:

| Path | Component | Auth Required? | Purpose |
|------|-----------|----------------|---------|
| `/login` | Login | No | Login form |
| `/register` | Register | No | Registration form |
| `/` | Home | Yes | Interview planner form |
| `/dashboard` | Dashboard | Yes | Analytics overview |
| `/history` | ReportsHistory | Yes | All past reports & resumes |
| `/interview/:id` | Interview | Yes | View single interview report |
| `/resume/new` | ResumeBuilder | Yes | Multi-tab resume input form |
| `/resume/:id` | ResumeView | Yes | Split-pane LaTeX workspace |

All protected routes are wrapped in `<Protected>` which checks auth state.

---

## 10. API Endpoints Summary

### Auth (`/api/auth`)
| Method | Path | Auth | Handler |
|--------|------|------|---------|
| POST | `/register` | No | Creates user, returns JWT |
| POST | `/login` | No | Validates credentials, returns JWT |
| GET | `/logout` | No | Blacklists token, clears cookie |
| GET | `/get-me` | Yes | Returns current user from JWT |

### Interview (`/api/interview`)
| Method | Path | Auth | Handler |
|--------|------|------|---------|
| POST | `/` | Yes | Upload resume + JD → AI generates report |
| GET | `/` | Yes | Get all reports for current user |
| GET | `/:id` | Yes | Get single report (supports MongoDB ID or UUID) |

### Resume (`/api/resume`)
| Method | Path | Auth | Handler |
|--------|------|------|---------|
| POST | `/generate` | Yes | Submit resume details → AI generates LaTeX |
| GET | `/` | Yes | Get all resumes for current user |
| GET | `/:id` | Yes | Get single resume (supports MongoDB ID or UUID) |

---

## 11. Database Models

### User
```
{ username: String (unique), email: String (unique), password: String (hashed) }
```

### BlacklistToken
```
{ token: String, createdAt, updatedAt }
```

### InterviewReport
```
{ jobDescription, resume, selfDescription, matchScore (0-100),
  technicalQuestions: [{question, intention, answer}],
  behaviouralQuestionsSchema: [{question, intention, answer}],
  skillGap: [{skill, severity}],
  preparationPlanS: [{day, focus, task}],
  user: ObjectId, uuid: String (auto-generated) }
```

### Resume
```
{ user: ObjectId, atsScoreEstimate: Number, atsFeedback: [String],
  suggestedKeywords: [String],
  personalInfo: {name, email, phone, location, links: [{label, url}]},
  summary: String, skills: [{category, items}],
  experience: [{company, position, location, dateRange, highlights}],
  projects: [{title, technologies, date, link, highlights}],
  education: [{institution, degree, location, dateRange, gpa}],
  certifications: [{name, issuer, date}],
  latexCode: String, uuid: String (auto-generated) }
```

---

## 12. Deployment

### Docker Setup

`docker-compose.yml` defines two services:
- **backend** → builds from `Backend/Dockerfile`, exposes port 3000, reads `.env`
- **frontend** → builds from `Frontend/Dockerfile`, exposes port 5173→80 (nginx)

### Production

- **Backend**: Deployed on **Render** at `https://careerforge-backend-w18z.onrender.com`
- **Frontend**: Deployed on **Vercel** (detected by the CORS config allowing `*.vercel.app`)
- The frontend's Axios instances auto-detect: if `localhost` → use `http://localhost:3000`, else → use the Render URL

---

## 13. Environment Variables

The Backend requires these in `Backend/.env`:

| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (3000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `GOOGLE_GENAI_API_KEY` | Google Gemini API key |

---

> **Tip:** To quickly run the project: `npm run dev` from the root. Make sure MongoDB is running and the `Backend/.env` file has all 4 variables set.
