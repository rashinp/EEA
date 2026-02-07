# Deployment Guide for University AI Policy Analyzer

This guide explains how to deploy the entire application (Frontend, Python Backend, and n8n) using Docker. This is the simplest and most robust way to run the project.

## 📋 Prerequisites
- **Docker Desktop** installed and running.

## 🚀 Quick Start (Docker Compose)
We have set up a `docker-compose.yml` file that orchestrates all three services.

### 1. Build and Run
Open your terminal in the project folder and run:
```bash
docker-compose up --build -d
```
- `--build`: Rebuilds the images to ensure latest code is used.
- `-d`: Runs in "detached" mode (background).

### 2. Access the Application
- **Frontend App**: Open [http://localhost:8080](http://localhost:8080) in your browser.
- **n8n Workflow Editor**: Open [http://localhost:5678](http://localhost:5678).
- **Python API**: Running internally on port 5001.

### 3. Final Configuration (First Run Only)
Since this is a fresh n8n instance in Docker:
1.  Go to [http://localhost:5678](http://localhost:5678).
2.  Set up the initial n8n owner account.
3.  **Import Workflow**:
    -   Import `agent_refined_v9.json` from your project folder.
4.  **Configure Credentials**:
    -   Add your **Google Gemini API Key** credential.
5.  **Activate Workflow**:
    -   Toggle the workflow to **Active**.

## 🛑 Stopping the Application
To stop all services:
```bash
docker-compose down
```

## 📂 Architecture Details

| Service | Internal Port | Host Port | Description |
| :--- | :--- | :--- | :--- |
| **frontend** | 80 | 8080 | Serves the React App via Nginx. Proxies `/api/n8n` requests to `n8n`. |
| **backend** | 5001 | 5001 | Python Flask API for PDF extraction. |
| **n8n** | 5678 | 5678 | Orchestrates the AI analysis. |

### Note on Connectivity
- The **Frontend** talks to **n8n** via an Nginx proxy (`/api/n8n` -> `http://n8n:5678`).
- **n8n** talks to the **Backend** via `http://host.docker.internal:5001` (mapped to the host's port 5001, which the backend exposes).

## ☁️ Cloud Deployment (AWS/DigitalOcean/Azure)
To deploy this to a cloud server:
1.  Copy this entire folder to your server.
2.  Install Docker and Docker Compose on the server.
3.  Run `docker-compose up --build -d`.
4.  Open the necessary ports (8080, 5678) in your server's firewall.
