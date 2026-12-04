# UNIORA — Citizen Connect

**AI-Powered Welfare Scheme Recommendation, Eligibility Discovery & Citizen Readiness Platform**

> **Live Platform • Awarded ₹1,00,000 Seed Funding** under the **KPRIET Seed Money Scheme** (2026)  
> Built by a **7-member engineering team** led by **Antony Rojes Corera M**

---

## Overview

Millions of citizens miss out on government welfare benefits due to fragmented portals, complex eligibility criteria, and opaque documentation requirements. **UNIORA (Citizen Connect)** bridges this gap by matching citizen profiles against **4,000+ welfare schemes** with sub-100ms query latency, conversational AI intake, and automated document verification.

### Key Highlights
- **Semantic & Multi-Attribute Matching:** Matches user eligibility profiles against **4,000+ welfare schemes** using vector embeddings and multi-attribute ranking algorithms.
- **Conversational Intake Agent (`Ask UNIORA`):** Extracts unstructured citizen criteria through natural multi-turn dialogue, converts intent into structured queries, and triggers automated scheme search tools.
- **High-Performance Data Layer:** Normalized **PostgreSQL (Supabase)** schemas with composite indexing, Row-Level Security (RLS) policies, and optimized relational queries achieving **sub-100ms discovery latency** over continuously expanding records.
- **AI Document Verification:** Uses **Google GenAI Vision** (`google-genai`) to inspect and validate citizen documents before application submission.
- **Edge & Cloud Deployment:** Serverless edge routing via **Cloudflare Workers** paired with a modular **FastAPI** backend (`render.yaml`) for high availability and instant global routing.

---

## Core Platform Modules

UNIORA is organized into a modular 10-feature architecture (`features/`):

| Module | Capability |
| :--- | :--- |
| **`01_scheme_recommendation`** | Vector-based and multi-attribute scheme recommendation engine |
| **`02_ask_uniora`** | Conversational AI intake agent for multi-turn eligibility discovery |
| **`03_documents_verification`** | AI-powered document verification API (`/api/documents`) |
| **`04_eligible_schemes`** | Scheme ingestion, filtering, and eligibility matching API (`/api/schemes`) |
| **`05_my_readiness`** | Personalized readiness tracker and application checklist (`/api`) |
| **`06_government_services`** | Integrated directory of essential government services |
| **`07_faq`** | Interactive citizen FAQ and guidance center |
| **`08_settings`** | Account and notification preferences |
| **`09_language`** | Multilingual localization support |
| **`10_profile`** | Citizen demographic and socio-economic profile management |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend & API** | Python, FastAPI, Uvicorn, Pydantic, HTTPX |
| **AI & Vision** | Vector Embeddings, Multi-Attribute Ranking, Google GenAI (`google-genai`), Pillow |
| **Database & Auth** | PostgreSQL, Supabase (Auth, RLS Policies, Migrations, Seed Data) |
| **Edge & Deployment** | Cloudflare Workers, Render (`render.yaml`) |
| **Frontend & Design** | HTML5, CSS3, JavaScript, Figma |

---

## Repository Structure

```text
├── auth/                      # Authentication flows (login, signup)
├── backend/                   # FastAPI entrypoint (main.py), config, Supabase DB client
├── common/                    # Shared UI components, CSS, JS, assets, and static data
├── dashboard/                 # Main citizen dashboard interface
├── features/                  # 10 modular feature packages (01_scheme_recommendation .. 10_profile)
├── supabase/                  # PostgreSQL migrations, RLS policies, and seed scripts
├── index.html                 # Landing page
├── render.yaml                # Backend deployment configuration
└── requirements.txt           # Python dependencies
```

---

## Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/Antony-Rojes/UNIORA.git
cd UNIORA
```

### 2. Install Backend Dependencies
```bash
python -m venv venv
# Windows PowerShell: .\venv\Scripts\Activate.ps1
# macOS / Linux:      source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory with your Supabase and Google GenAI credentials:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_or_service_key
GOOGLE_API_KEY=your_gemini_api_key
```

### 4. Run the FastAPI Server
```bash
uvicorn backend.main:app --reload
```
Verify the server health check at `http://127.0.0.1:8000/health` (and interactive API docs at `http://127.0.0.1:8000/docs`).

---

## Team & Recognition

- **Funding:** Awarded **₹1,00,000 Seed Funding** under the **KPRIET Seed Money Scheme** (2026).
- **Team:** Engineered by a **7-member cross-functional team**, led by **Antony Rojes Corera M** (Team Leader & System Architect).
