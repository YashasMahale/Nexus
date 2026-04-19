# NEXUS AI OS

A high-performance personal intelligence layer designed to centralize tasks, habits, goals, and financial telemetry within a unified, glassmorphism-inspired ecosystem. NEXUS leverages the Gemini Pro architecture to transform raw personal data into actionable cognitive insights.

## The Vision

In an era of fragmented digital tools, NEXUS provides a singular, local-first platform where productivity meets intelligence. It is not just a dashboard; it is a cognitive companion designed to reduce mental overhead and accelerate personal growth through data-driven reflection.

## Key Features

- **Personal AI Brain**: Direct integration with Gemini Pro for planning, motivation, and deep journal analysis.
- **Adaptive Task Management**: Intelligent priority labeling and category-based progress tracking.
- **Biometric Journaling**: Reflection-focused journal with automated sentiment analysis and growth tracking.
- **Financial Telemetry**: Precise expense tracking with categorical spending analysis and net balance visualization.
- **Focus Engineering**: Pomodoro-based deep work timer with session history and productivity scoring.
- **Habit Architecture**: Daily consistency tracking with weekly velocity scores and trend visualization.
- **Architecture of Record**: Polyglot persistence using SQLite for relational data and MongoDB for flexible user profiles.

## System Architecture

### Frontend Layer
Built with React 19 and Vite for a lightning-fast, highly responsive single-page application.
- **Design System**: Custom Vanilla CSS implementation of modern Glassmorphism.
- **State Management**: React Context API for lightweight, efficient data synchronization.
- **Data Visualization**: Chart.js for rendering beautiful, interactive performance metrics.

### Backend Layer
A robust FastAPI architecture designed for high concurrency and local reliability.
- **Relational Core**: SQLAlchemy + SQLite for structured operations (Tasks, Habits, Goals).
- **Document Store**: Motor-Asyncio + MongoDB for flexible telemetry and user-specific metadata.
- **Security**: JWT (JSON Web Token) based authentication with secure local data isolation.

### Intelligence Layer
The project integrates directly with Google's Gemini Flash model to provide real-time processing of user inputs.

## Technical Stack

- **Frontend**: React, Lucide, Chart.js, Vite
- **Backend**: FastAPI, SQLAlchemy, Motor, Pydantic
- **Databases**: SQLite (Relational), MongoDB (Document)
- **AI Infrastructure**: Google Gemini Pro (2.5-Flash)

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB instance (Local or Atlas)
- Gemini API Key

### Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Configure environment: Create a `.env` file with your `MONGODB_URI` and `JWT_SECRET`.
4. Start the server: `uvicorn main:app --reload`

### Frontend Setup
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

### API Integration
- Navigate to the **Settings** panel within the application.
- Securely input your Gemini API Key to unlock all intelligence features.

## Portfolio & Credits
Developed as a showcase of modern full-stack engineering and human-centric AI design. Targeted at performance-driven individuals who value data privacy and integrated productivity.
