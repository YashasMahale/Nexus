# NEXUS AI OS - System Architecture

## 1. Overview
NEXUS AI OS is a modern, full-stack personal productivity dashboard featuring AI-powered insights, goal tracking, habits, journaling, and expense tracking. The project is split into a separated frontend and backend architecture, utilizing multiple database systems depending on the nature of the data.

## 2. Frontend Architecture
- **Framework**: Built with React and structured using Vite for rapid development and optimized builds (`npm run dev`/`npm run build`).
- **Styling**: Uses CSS.
- **Key Libraries**:
  - `react-chartjs-2` & `chart.js`: Used for rendering interactive data visualizations and expense charts.
  - `lucide-react`: Used for UI iconography.
- **Client-Server Communication**: Interacts with the backend via the native `Fetch` API, configured in `src/api.js`. It prepends `http://localhost:8000` to all API requests and sends JWT Bearer tokens from localStorage to authenticate requests.

## 3. Backend Architecture
- **Framework**: Built using FastAPI (Python) running on an ASGI server (Uvicorn).
- **Core Principles**: Defines RESTful endpoints returning JSON models validated by Pydantic schemas. 
- **AI Integration**: Integrates directly with the **Google Gemini API** (`gemini-2.5-flash`) using direct HTTP requests inside endpoints like `/api/chat`, `/api/chat/insight`, and `/api/journal/analyze`. The API key is stored securely per-user in their settings.
- **Authentication**: JWT-based auth flow (`services/auth_service.py`), supporting secure registration, login, and password resets (`services/email_service.py`). It also elegantly supports an unauthenticated "Guest" mode using a mock `legacy` user ID.

## 4. Databases
The system employs a polyglot persistence strategy, using two distinct database technologies:

### 1. SQLite (Main Relational DB)
- **Role**: Serves as the primary operational database, storing core productivity records.
- **Integration**: Accessed synchronously via the SQLAlchemy ORM (`models.py`, `database.py`).
- **Data Models**: Stores `Task`, `Goal`, `Habit`, `FocusSession`, `Expense`, `JournalEntry`, and `Settings`. These are associated with a `user_id`.

### 2. MongoDB (User & Analytics DB)
- **Role**: Manages complex document-based structures like User accounts and semi-structured interaction logging.
- **Integration**: Accessed asynchronously using the `motor_asyncio` driver (`utils/mongo_db.py`). Includes a graceful fallback to an in-memory `mongomock` instance if a real local MongoDB daemon (port 27017) isn't running, meaning the app remains partially functional out of the box.
- **Data Models**: Stores `users` (credentials, preferences, last login) and heavily nested structures like `usage_history` arrays holding AI query timestamps.

## 5. Component Relations & Data Flow
1. **User Action**: The user interface triggers a state change in the React application (e.g., clicking "Complete Task" or sending a chat message).
2. **API Request**: The frontend calls the corresponding method in `src/api.js`, hitting the FastAPI backend on port 8000.
3. **Authentication Boundary**: FastAPI middleware decodes the JWT token. 
    - If valid, the MongoDB `users` collection is fetched to attach the user profile to the request context. 
    - If no token is provided, a fallback "Guest" ID is used.
4. **Data Operations**:
    - **Standard Requests**: The backend utilizes SQLAlchemy to parse, modify, and save the state synchronously inside SQLite (`nexus.db`).
    - **AI Requests**: In tools like the AI Journal Analyzer, the backend retrieves recent SQLite journal entries, retrieves the Google Gemini API key from SQLite user settings, stores the query trace in MongoDB for usage history, and proxies the query to Google API's endpoints.
5. **Response Evaluation**: FastAPI validates the outgoing payload using Pydantic, serializing the data back to JSON, and the React frontend updates the UI contexts (`AppContext.jsx`) to reflect the modifications seamlessly.
