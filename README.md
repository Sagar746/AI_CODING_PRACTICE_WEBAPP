# AI Coding Practice

> A full-stack workspace for practicing Python with AI-generated exercises, sandboxed code execution, and instant feedback.

The project is split into two independently runnable applications:

- **Frontend** — React, TypeScript, Vite, and Tailwind CSS
- **Backend** — FastAPI and Uvicorn

## ✨ Quick look

| App | Technology | Local URL |
| --- | --- | --- |
| Frontend | React + TypeScript + Vite | [http://localhost:5173](http://localhost:5173) |
| Backend API | FastAPI + Uvicorn | [http://localhost:8000](http://localhost:8000) |
| API documentation | FastAPI / Swagger UI | [http://localhost:8000/docs](http://localhost:8000/docs) |

## 🗄️ Database

The backend uses SQLite through SQLAlchemy. The local database is created
automatically at `backend/app.db` the first time the API connects.

The frontend does not connect to SQLite directly. Browsers cannot safely open
the server's database file, so the React app calls the backend `/health`
endpoint and receives the database connection status through the API.

To use a different backend URL, create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

The SQLite database file is ignored by Git.

The database includes a `exercises` table with a foreign key to `users`. Each
exercise stores its topic, difficulty, question, optional multiple-choice
options, answer, explanation, attempt state, and completion information.

## ✅ Prerequisites

Install the following before getting started:

- **Node.js** 18 or newer
- **npm** 9 or newer
- **Python** 3.10 or newer
- **Git**

Check your installed versions:

```bash
node --version
npm --version
python3 --version
```

## 🚀 Run the project locally

Clone the repository and move into the project directory:

```bash
git clone https://github.com/Sagar746/AI_CODING_PRACTICE_WEBAPP.git
cd AI_CODING_PRACTICE_WEBAPP
```

Run the frontend and backend in separate terminal windows.

### 1. Start the backend

```bash
cd backend

# macOS/Linux
python3 -m venv venv
source .venv/bin/activate

# Windows PowerShell
# py -m venv .venv
# .venv\Scripts\Activate.ps1

python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API is now available at [http://localhost:8000](http://localhost:8000).

Verify that it is running:

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{
  "status": "healthy"
}
```

Interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

### Authentication configuration

Activation links use `BACKEND_URL` and are printed to the backend console in
development when SMTP is not configured. For email delivery, configure
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM`.
Set a strong `JWT_SECRET_KEY` in production. Optional token lifetimes are
controlled by `VERIFICATION_TOKEN_MINUTES` and `ACCESS_TOKEN_MINUTES`.

### AI exercise generation

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey),
then put it in `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
# Optional; defaults to gemini-3.5-flash-lite
GEMINI_MODEL=gemini-3.5-flash-lite
```

The backend loads this file on startup; restart the backend after adding or
changing the key. `backend/.env` is ignored by Git. Never add the API key to
the frontend environment or commit it to Git.

Generated exercises include console input/output examples. The frontend runs
learner code against those examples in a browser Web Worker using Pyodide.
Learners can submit an exercise as completed only after all examples pass.

### 2. Start the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally [http://localhost:5173](http://localhost:5173).

## 🧰 Useful commands

### Frontend

Run these commands from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

### Backend

Run these commands from `backend/` with the virtual environment activated:

| Command | Purpose |
| --- | --- |
| `uvicorn app.main:app --reload` | Start the FastAPI development server |
| `uvicorn app.main:app --host 0.0.0.0 --port 8000` | Start the API on all network interfaces |

## 🗂️ Project structure

```text
AI_CODING_PRACTICE_WEBAPP/
├── backend/
│   ├── app/
│   │   └── main.py           # FastAPI application and health endpoints
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/                  # React application source
│   ├── public/               # Static assets
│   ├── package.json          # Node scripts and dependencies
│   └── vite.config.ts        # Vite configuration
└── README.md
```

## 🔌 Backend endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Confirms that the API is running |
| `GET` | `/health` | Returns the service health status |
| `POST` | `/auth/register` | Creates an account and sends an email activation link |
| `POST` | `/auth/resend-verification` | Sends a new 6-digit verification code |
| `POST` | `/auth/verify-code` | Verifies the 6-digit code sent by email |
| `POST` | `/auth/login` | Returns a JWT after email activation |
| `GET` | `/auth/me` | Returns the authenticated user (`Authorization: Bearer <token>`) |
| `POST` | `/exercises/generate` | Generates a Python exercise for an authenticated learner's selected level |
| `POST` | `/exercises/{exercise_id}/complete` | Saves a learner's completed exercise |
| `GET` | `/docs` | Opens the interactive Swagger API documentation |

## 🛠️ Troubleshooting

### Port already in use

Start the backend on another port:

```bash
uvicorn app.main:app --reload --port 8001
```

Start the frontend on another port:

```bash
npm run dev -- --port 5174
```

### Python dependencies fail to install

Make sure the virtual environment is active and try:

```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### Frontend dependencies look stale

From `frontend/`, remove the local install and reinstall:

```bash
rm -rf node_modules
npm install
```

On Windows, delete `node_modules` manually or use PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

## 🌱 Development notes

- Keep the backend terminal running while developing the frontend.
- The backend reloads automatically when Python files change.
- The frontend reloads automatically when source files change.
- Do not commit `.venv/`, `node_modules/`, or local environment files.

## 📄 License

No license has been specified yet.
