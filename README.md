# 🏋️‍♂️ Fitness Platform: Full-Stack AI Ecosystem & Autonomous Agent OS

[![Antigravity Compatible](https://img.shields.io/badge/Antigravity-Compatible-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://github.com/OxDurgeshxO/fitness-platform-architecture)
[![Cursor Rules Ready](https://img.shields.io/badge/Cursor-Rules%20Ready-000000?style=for-the-badge&logo=cursor&logoColor=white)](https://github.com/OxDurgeshxO/fitness-platform-architecture)
[![React 19](https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> 🔗 **Live demo:** [fitness-coach.durgeshdsinha.workers.dev](https://fitness-coach.durgeshdsinha.workers.dev/) (the `apps/web` front end as a static site on Cloudflare Workers; the FastAPI backend is not hosted, so the coach, leaderboard and progress panels show built-in demo data)

> **Production-Grade Full-Stack AI Gym & Fitness Application** paired with an **Autonomous AI Agent Operating System** for **Google Antigravity IDE** and **Cursor IDE**.

---

## 🌟 Key Highlights

This repository is a **unified powerhouse** containing both:
1. **The Live Working Application Code:** A full-featured, 9-module React 19 + Three.js + Vite fitness application.
2. **The Autonomous Agent Harness:** Native Google Antigravity skills, Cursor rules, and a single-file universal master engineering prompt (`docs/prompts/GENERAL_CODING_OS.md`) for general software development.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Client Tier (React 19 + Three.js + Vite)"]
        UI["Fitness & Health UI Modules
(Analyzer, Trainer, Dietician, IoT)"]
        CV["Client-Side Pose & Rep Tracking
(Computer Vision / Recharts)"]
    end

    subgraph Core["Core Application & State"]
        Router["App Router & State Machine"]
        Telemetry["Health & Sensor Telemetry Pipeline"]
        Recommender["Personalized Fitness Recommendation Engine"]
    end

    subgraph AgentOS["Autonomous Agent Harness"]
        Antigravity["Google Antigravity Custom Skills"]
        Cursor["Cursor System Rules (.cursorrules)"]
        OSPrompt["Autonomous Engineering Master Prompt
(docs/prompts/GENERAL_CODING_OS.md)"]
    end

    Client --> Core
    AgentOS -.->|"Orchestrates & Maintains"| Core
    AgentOS -.->|"Governs Development"| Client
```

---

## 🛠️ Tech Stack & Production Foundations

**Databases:** PostgreSQL · MongoDB · Redis · pgvector / Qdrant  
**DevOps:** Docker · Kubernetes · AWS · Terraform · GitHub Actions  
**Monitoring:** Prometheus · Grafana · ELK Stack  

---

## 🚀 Development Phases

```text
[x] Phase 1: Foundation          → Auth · Users · DB · API Gateway · CI/CD (Completed)
[x] Phase 2: Core Fitness        → Workout Planner · Exercise Library · Analytics (Completed)
[x] Phase 3: AI Vision           → Pose Detection · Rep Counter · Form Correction (Completed)
[x] Phase 4: Nutrition           → AI Nutritionist · Meal Generator · Calorie Tracking (Completed)
[x] Phase 5: Intelligence        → AI Chat Coach · Voice Assistant · Recommendations (Completed)
[x] Phase 6: Platform            → Admin · Security Headers · Audit Middleware (Completed)
[x] Phase 7: Growth              → Gamification · Achievements · Leaderboards (Completed)
[x] Phase 8: Ecosystem           → Wearables · IoT · Biometrics · Export (Completed)
```

### Active Local Services

- **Web Frontend**: [http://localhost:3000/](http://localhost:3000/) (Next.js 16 `apps/web`, static export on Cloudflare Workers)
- **FastAPI Backend**: [http://127.0.0.1:8000/](http://127.0.0.1:8000/) (Clean Architecture)
- **Interactive Swagger Docs**: [http://127.0.0.1:8000/api/v1/docs](http://127.0.0.1:8000/api/v1/docs)
- **E2E & Unit Test Suite**: 22/22 tests passing (`pytest tests/ -v`)

---

## 📱 Application Modules (Full-Stack Codebase)

Located in [`src/frontend/src/pages/`](./src/frontend/src/pages/):

| Module | Route | Description | Tech Highlights |
|---|---|---|---|
| **Form Analyzer** | `/analyzer` | Real-time workout pose & rep analysis | Recharts, telemetry cards, performance gauges |
| **AI Personal Trainer** | `/trainer` | Interactive workout generation & coaching | Framer Motion, workout schedule timelines |
| **AI Dietician** | `/dietician` | Meal planning, macros, calorie tracker | Macro distribution charts, meal plan generators |
| **Analytics Dashboard** | `/` | Central health telemetry hub | Radix UI, activity streaks, weekly efficiency |
| **Recommendation Engine** | `/recommender` | Personalized fitness & diet suggestions | Scoring algorithms, targeted exercise cards |
| **Smart Gym & IoT** | `/iot` | Telemetry interface for gym hardware & wearables | Device sync status, real-time sensor streams |
| **Coach Directory** | `/coaches` | Certified trainer profiles & consultation booking | Filterable directory, modal booking flow |
| **Gym Buddy** | `/buddy` | Community workout partners & social motivation | Buddy matching cards, chat interface |
| **Habit Tracker** | `/habits` | Daily fitness habits and consistency tracking | Streak counters, interactive habit check-ins |

---

## ⚡ Quick Start (Running Locally)

### Prerequisites
* **Node.js:** `>= 18.0.0`
* **pnpm:** `>= 8.0.0` (`npm install -g pnpm`)

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Start Development Server
```bash
# Start frontend dev server
cd src/frontend
pnpm run dev
```
Open **`http://localhost:5173`** in your browser.

### 3. Type Check & Production Build
```bash
# Verify TypeScript (0 errors)
pnpm --filter @caffeine/template-frontend run typecheck

# Compile production bundle
pnpm --filter @caffeine/template-frontend run build
```

---

## 🤖 Autonomous AI Agent OS & Skills

This repository doubles as an advanced agentic development environment:

### 1. Single Drop-in Master Prompt: [`docs/prompts/GENERAL_CODING_OS.md`](./docs/prompts/GENERAL_CODING_OS.md)
A universal, domain-agnostic software engineering operating system. Copy-paste this single document into **Claude Sonnet, ChatGPT, Gemini Pro, or Cursor** for any coding task across any stack. It enforces:
* **Role Orchestration:** Principal Architect, Backend Lead, Frontend Lead, SRE, Security, QA.
* **Universal Quality Gate:** Zero placeholder code, strict typing, observability, defensive errors.
* **14-Section Feature Delivery Contract:** RFC-level delivery structure for every feature.

### 2. Google Antigravity IDE Skills
* **`general-coding-os`:** [`.agents/skills/general-coding-os/`](./.agents/skills/general-coding-os/) — General software engineering across any stack.
* **`fitness-platform-architect`:** [`.agents/skills/fitness-platform-architect/`](./.agents/skills/fitness-platform-architect/) — Domain-specific fitness and CV architecture with 12 modular references.
* **Workspace Directives:** Auto-loaded via [`AGENTS.md`](./AGENTS.md) and [`GEMINI.md`](./GEMINI.md).
* **Always-On Rules:** [`.agents/rules/`](./.agents/rules/).

### 3. Cursor IDE Rules
* **Global Configuration:** [`.cursorrules`](./.cursorrules) in root.
* **Granular Rule Sets:** [`.cursor/rules/`](./.cursor/rules/) (`general-coding-os.mdc`, `frontend.mdc`, `backend.mdc`, `ai-vision.mdc`).

---

## 📁 Repository Structure

```text
fitness-platform-architecture/
├── .agents/                               # 🤖 Google Antigravity Skills & Rules
│   ├── rules/                             # Always-on workspace rules
│   │   ├── coding-standards.md
│   │   ├── fitness-architect.md
│   │   └── general-engineering-standards.md
│   └── skills/
│       ├── general-coding-os/             # Universal software engineering skill
│       │   └── SKILL.md
│       └── fitness-platform-architect/    # Domain-specific fitness architecture skill
│           ├── SKILL.md
│           └── references/                # 12 sub-domain reference manuals
│
├── .cursor/                               # ⚡ Cursor IDE Rules (.mdc)
│   └── rules/
│       ├── ai-vision.mdc
│       ├── backend.mdc
│       ├── fitness-architect.mdc
│       ├── frontend.mdc
│       └── general-coding-os.mdc
│
├── .cursorrules                           # Global Cursor Composer rules
├── AGENTS.md / GEMINI.md                  # Project-level agent directives
├── docs/
│   └── prompts/                           # 🌐 Engineering Prompts & Universal Prompt OS
│       ├── 00_MASTER_SYSTEM_PROMPT.md     # Master prompt & quality gate (00–13)
│       └── GENERAL_CODING_OS.md           # Single-file universal prompt OS
│
├── src/
│   ├── frontend/                          # 🚀 React 19 + Three.js + Vite Application
│   │   ├── src/
│   │   │   ├── pages/                     # 9 Complete Application Pages
│   │   │   │   ├── AnalyzerPage.tsx       # Pose & Form Analyzer
│   │   │   │   ├── TrainerPage.tsx        # AI Personal Trainer
│   │   │   │   ├── DieticianPage.tsx      # AI Nutritionist
│   │   │   │   ├── DashboardPage.tsx      # Central Analytics Dashboard
│   │   │   │   ├── RecommenderPage.tsx    # Recommendation Engine
│   │   │   │   ├── IoTPage.tsx            # Smart Gym & Wearables
│   │   │   │   ├── CoachesPage.tsx        # Coach Directory
│   │   │   │   ├── BuddyPage.tsx          # Gym Buddy Community
│   │   │   │   └── HabitsPage.tsx         # Daily Habit Tracker
│   │   │   ├── components/                # GlassCard, NeonBadge, UI components
│   │   │   ├── hooks/                     # Custom telemetry & state hooks
│   │   │   └── App.tsx                    # TanStack router configuration
│   │   ├── package.json                   # Frontend dependencies
│   │   └── vite.config.js                 # Vite bundler config
│   │
│   └── backend/                           # 📦 Backend Canister & API schemas
│       ├── lib/                           # Domain libraries
│       └── main.mo                        # Backend actor
│
├── package.json                           # Root monorepo workspace
├── pnpm-workspace.yaml                    # Pre-configured workspace with build fixes
└── README.md
```

---

## 🛡️ Pre-Response Quality Gate

Every feature implemented under this harness must pass:
- [ ] Zero placeholder or stub code (`// TODO`, `pass`, dummy data).
- [ ] Strict types across all layers (TypeScript strict mode, Pydantic v2 schemas).
- [ ] Security standards applied (no hardcoded secrets, RBAC authorization checked).
- [ ] Structured JSON logging and observability hooks wired.
- [ ] Automated tests provided.

---

## 📄 License

MIT © [Durgesh Dutt Sinha](https://github.com/OxDurgeshxO)

---

## 🏛️ System Architecture Diagrams

### 1. High-Level Platform Topology

```mermaid
graph TD
    subgraph ClientLayer["Edge & Client Devices"]
        MobileApp["Mobile App (iOS / Android)"]
        WebPortal["Web Portal (React / WebGL)"]
        Wearable["Wearable Devices (Apple Watch / Garmin / BLE)"]
        CamStream["Camera Video Feed (WebRTC / RTSP)"]
    end

    subgraph GatewayLayer["API & Ingestion Gateway"]
        APIGW["API Gateway (Rate Limiting, JWT Auth)"]
        WSServer["WebSocket Telemetry Gateway"]
    end

    subgraph ServiceMesh["Microservices Mesh"]
        PoseService["Computer Vision Pose Service (MediaPipe / ONNX)"]
        DietAgent["AI Nutrition & Diet Agent (LLM Reasoning)"]
        WorkoutEngine["Workout State Engine (Rep & Form Tracker)"]
        AnalyticsSvc["Biometric & Telemetry Analytics"]
    end

    subgraph DataLayer["Storage & Cache Infrastructure"]
        PG["PostgreSQL (User State, Workouts, Diets)"]
        Redis["Redis (Live Session State & Pub/Sub)"]
        BlobStore["Cloud Object Storage (Video Keyframes, Models)"]
        TimeSeries["Time-Series DB (Heart Rate, Cadence)"]
    end

    MobileApp --> APIGW
    WebPortal --> APIGW
    Wearable --> WSServer
    CamStream --> PoseService

    APIGW --> WorkoutEngine
    APIGW --> DietAgent
    WSServer --> AnalyticsSvc

    PoseService --> WorkoutEngine
    WorkoutEngine --> Redis
    WorkoutEngine --> PG
    DietAgent --> PG
    AnalyticsSvc --> TimeSeries
```

---

### 2. Real-Time Computer Vision Pose Estimation Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User as Athlete
    participant Cam as Video Capture (60 FPS)
    participant Worker as MediaPipe Pose Worker
    participant Engine as Repetition & Angle Engine
    participant Audio as Voice Coach Feedback
    participant Store as Session Store

    User->>Cam: Begin Exercise (e.g. Squat / Deadlift)
    loop Every Video Frame
        Cam->>Worker: Raw RGB Frame (1080p / 720p)
        Worker->>Worker: 33 Skeletal Keypoint Coordinate Extraction
        Worker->>Engine: Normalized 3D Landmark Vectors (x, y, z, visibility)
        Engine->>Engine: Compute Joint Angles (Hip, Knee, Ankle, Spine)
        alt Form Deviation (Knee Valgus / Rounded Back)
            Engine->>Audio: Trigger Real-time Form Correction Prompt
            Audio-->>User: "Keep chest up, knees tracking over toes"
        else Valid Repetition Cycle (Eccentric -> Concentric)
            Engine->>Engine: Increment Rep Count (Depth Verified)
            Engine->>Store: Append Rep Metric (Angle Min/Max, Velocity)
        end
    end
    User->>Cam: Exercise Complete
    Engine->>Store: Persist Set Summary (Reps, Form Accuracy %, Time Under Tension)
```

---

### 3. Wearable & Biometric Streaming Data Pipeline

```mermaid
flowchart LR
    BLE["BLE Sensor / Smartwatch"] -->|HR, HRV, SpO2| Bridge["Mobile BLE Bridge"]
    Bridge -->|MQTT / WebSocket| TelemetryIngest["Telemetry Ingestion Worker"]
    TelemetryIngest -->|Raw Metrics| Kafka["Telemetry Event Stream"]
    Kafka --> StreamAnalytics["Real-time Stress & Strain Analyzer"]
    Kafka --> TSDB["Time-Series Datastore"]
    StreamAnalytics -->|Recovery Score Alert| Notif["Push Notification Service"]
    Notif -->|Alert| AthleteDevice["User Device: Ready for High-Intensity Training"]
```
