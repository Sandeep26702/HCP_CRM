# AI-First CRM HCP Module

This is the completed assignment for the AI-First CRM HCP Module.

## Tech Stack
* **Frontend**: React (Vite) + Redux Toolkit + Vanilla CSS
* **Backend**: Python (FastAPI) + LangGraph + Langchain + Groq (gemma2-9b-it)
* **Database**: MySQL (via SQLAlchemy)

## Setup Instructions

### 1. Database Setup
Ensure you have MySQL running. Create a database named `hcp_crm` or any name you prefer.
Update the `MYSQL_URL` in `backend/.env` with your credentials:
```
MYSQL_URL=mysql+pymysql://root:password@localhost:3306/hcp_crm
```

### 2. Groq API Key
Add your Groq API key to the `backend/.env` file:
```
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Running the Backend
Open a terminal and run:
```bash
cd backend
python -m venv venv
# Activate venv: .\venv\Scripts\activate (Windows) or source venv/bin/activate (Mac/Linux)
pip install -r requirements.txt
uvicorn main:app --reload
```

### 4. Running the Frontend
Open a new terminal and run:
```bash
cd frontend
npm install
npm run dev
```

### 5. Using the Application
* Open the frontend in your browser (usually `http://localhost:5173`).
* You can manually fill the **Log Interaction Form** on the left.
* Or, use the **AI Assistant** on the right! Try sending: *"Log a meeting with Dr. John Doe where we discussed Product X and the sentiment was positive."* 
* The LangGraph agent will automatically extract the details and save them to the MySQL database!

## Required LangGraph Tools Implemented:
1. `log_interaction` (Mandatory)
2. `edit_interaction` (Mandatory)
3. `search_hcps`
4. `get_interaction_history`
5. `suggest_follow_ups`
