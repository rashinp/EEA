# University AI Policy Analyzer

A comprehensive tool to evaluate university AI policies against key ethical principles (Transparency, Fairness, Data Privacy, Human Oversight, and Academic Integrity). This project uses a **React Result Dashboard**, a **Python Flask Backend** for PDF extraction, and an **n8n Workflow** for LLM orchestration (Gemini).

## 🚀 Features
- **PDF Text Extraction**: Python inputs raw PDF policies and extracts clean text.
- **Agentic Workflow**: n8n orchestrates the analysis using Google Gemini.
- **Ethical Scoring**: Evaluates policies on a 0-100 scale across 5 ethical dimensions.
- **Visual Dashboard**: React + Tailwind CSS frontend for a premium user experience.

## 📂 Project Structure
```
.
├── src/                  # React Frontend Source
│   ├── App.tsx           # Main Dashboard UI
│   ├── api.ts            # API Integration
├── pdf_extractor_api.py  # Python Backend (Flask)
├── agent_refined_v6.json # n8n Workflow File
├── start_backend.sh      # Helper script to launch Python server
└── vite.config.ts        # Vite Configuration (Proxy setup)
```

## 🛠️ Setup & Installation

### 1. Prerequisites
- Node.js & npm
- Python 3.9+
- n8n (installed via npm or Docker)
- Google Gemini API Key

### 2. Frontend Setup
```bash
npm install
npm run dev
```
The frontend will run at `http://localhost:5173`.

### 3. Backend Setup
The Python backend extracts text from PDFs.
```bash
# Install dependencies
pip3 install flask pypdf2

# Run the server
./start_backend.sh
# OR manually:
# python3 pdf_extractor_api.py
```
The backend runs at `http://localhost:5001`.

### 4. n8n Workflow Setup
1. Open n8n (`http://localhost:5678`).
2. Import `agent_refined_v9.json` from this repository.
3. Configure your **Google Gemini(PaLM) Api account** credential in the Gemini node.
4. Activate the workflow.

## 🔗 Architecture
1. **Frontend**: Uploads PDF + University Name → Proxied to n8n Webhook.
2. **n8n**: Receives file → Sends to Python Backend (`host.docker.internal:5001`).
3. **Python**: Extracts text from PDF → Returns text to n8n.
4. **n8n**: Prompts Gemini with text + Ethical Framework → Receives JSON analysis.
5. **n8n**: Responds to Frontend with structured JSON.
6. **Frontend**: Renders the analysis in the dashboard.
