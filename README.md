# Quoran

Full-stack Quran association platform built with Next.js, Tailwind CSS, Express, and SQLite.

## Project structure

```text
.
|-- backend
|   |-- config
|   |-- controllers
|   |-- data
|   |-- middleware
|   |-- models
|   |-- routes
|   |-- scripts
|   |-- services
|   |-- uploads
|   |-- .env.example
|   |-- package.json
|   `-- server.js
|-- frontend
|   |-- components
|   |-- pages
|   |-- services
|   |-- styles
|   |-- .env.local.example
|   `-- package.json
`-- README.md
```

## Features

- Teacher and student roles with JWT authentication
- Teacher-created student logins grouped by teaching circles
- Group competition, leaderboard ranking, and motivation scores
- Quran browser with Surah and Ayah views from AlQuran Cloud
- Search/filter for Surahs, Ayahs, and recordings
- Audio recording and upload flow
- Surah recitation analysis with highlighted mistakes
- Teacher/student dashboards
- Association demo seed data

## Run locally

No Docker and no PostgreSQL setup are required.
The backend creates and uses a local SQLite database file at `backend/data/quoran.sqlite`.

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Windows PowerShell:

```powershell
Set-Location backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```

### 2. Frontend

Open a second terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Windows PowerShell:

```powershell
Set-Location frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Frontend: `http://localhost:3000`  
Backend: `http://localhost:5000`

## Demo logins

- Teacher: `prof.hatem` / `prof1234`
- Student: `sara.hifdh` / `test1234`
- Student: `omar.nour` / `test1234`

## API routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Teacher

- `POST /api/teacher/groups`
- `POST /api/teacher/students`

### Quran

- `GET /api/quran/surahs`
- `GET /api/quran/surahs?search=&revelationType=`
- `GET /api/quran/surahs/:surahNumber`
- `GET /api/quran/surahs/:surahNumber?ayah=&query=`

### Recitation

- `POST /api/recitation/analyze-surah`

### Progress

- `GET /api/progress/dashboard`
- `POST /api/progress`

### Recordings

- `GET /api/recordings`
- `GET /api/recordings?query=&surahNumber=&ayahNumber=`
- `POST /api/recordings`

## Notes

- Recordings are stored in `backend/uploads`.
- Set `OPENAI_API_KEY` in `backend/.env` if you want recitation transcription.
