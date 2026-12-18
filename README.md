<<<<<<< HEAD
# CivicConnect – AI-Powered Community Issue Reporting and Resolution Tracking System

CivicConnect is a full-stack Next.js (App Router) web application that enables citizens to report neighborhood civic problems and helps municipal administrators track, triage, and resolve them efficiently.

## Tech Stack

- **Framework:** Next.js (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS, Lucide React icons, Recharts
- **Database & ORM:** SQLite with Prisma ORM
- **Authentication:** Custom JWT sessions (`jose`) in HTTP-only cookies + `bcryptjs` password hashing + React Context API (`AuthContext`)
- **AI Integration:** Google Gemini AI via official `@google/genai` SDK (**AI Complaint Assistant**)

## Supported Complaint Categories

1. Road and pothole problems
2. Garbage management
3. Water supply issues
4. Drainage problems
5. Streetlight problems
6. Other civic issues

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (`.env`):**
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your-secret-key"
   GEMINI_API_KEY="your-google-gemini-api-key"
   ```
   > **Note:** Add a valid `GEMINI_API_KEY` from Google AI Studio to enable the **Improve with AI** button in the Report an Issue page.

3. **Initialize SQLite database & seed sample data:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts (Seeded)

- **Citizen Account:** `citizen@civicconnect.com` / `Citizen@123`
- **Admin Account:** `admin@civicconnect.gov` / `Admin@123`
=======
# CivicConnectO
AI-powered community issue reporting and tracking platform that connects citizens with administrators to report, manage, and resolve public issues using Google Gemini AI.
>>>>>>> e29ada97f7bd8dc96bded0fac823c11f7cbe6b1c
