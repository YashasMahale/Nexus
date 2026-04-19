from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import json
import datetime
from pydantic import BaseModel
import requests

from models import Base, Task, Goal, Habit, FocusSession, Expense, JournalEntry, Settings
import models
from database import engine, get_db

from routes.auth_routes import router as auth_router, get_current_user
from utils.mongo_db import connect_to_mongo, close_mongo_connection, get_mongo_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="NEXUS AI OS")

@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)

# --- Pydantic Schemas ---
class TaskCreate(BaseModel):
    text: str
    pri: str = "med"
    cat: str = "General"

class GoalCreate(BaseModel):
    title: str
    dead: str = ""
    desc: str = ""
    cat: str = "Personal"
    pct: int = 0

class HabitCreate(BaseModel):
    name: str
    emoji: str = ""

class HabitToggle(BaseModel):
    date: str

class FocusSessionCreate(BaseModel):
    task: str
    dur: int

class ExpenseCreate(BaseModel):
    name: str
    amt: float
    type: str
    cat: str

class JournalEntryCreate(BaseModel):
    content: str
    mood: str
    words: int

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

# --- Endpoints ---

@app.get("/api/state")
def get_full_state(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    uid = str(current_user["_id"])
    tasks = db.query(Task).filter(Task.user_id == uid).all()
    goals = db.query(Goal).filter(Goal.user_id == uid).all()
    habits = db.query(Habit).filter(Habit.user_id == uid).all()
    sessions = db.query(FocusSession).filter(FocusSession.user_id == uid).all()
    expenses = db.query(Expense).filter(Expense.user_id == uid).order_by(Expense.date.desc()).all()
    journal = db.query(JournalEntry).filter(JournalEntry.user_id == uid).order_by(JournalEntry.date.desc()).all()
    settings_db = db.query(Settings).filter(Settings.user_id == uid).all()
    
    prefs = {"name": current_user.get("name", "Chief"), "sound": True, "ai": True, "notif": False}
    api_key_set = False
    for s in settings_db:
        if s.key == "prefs":
            prefs = json.loads(s.value)
        elif s.key == "anthropic_key":
            api_key_set = bool(s.value)

    return {
        "tasks": [{"id": t.id, "text": t.text, "pri": t.pri, "cat": t.cat, "done": t.done, "created_at": t.created_at.isoformat() if t.created_at else None, "completed_at": t.completed_at.isoformat() if t.completed_at else None} for t in tasks],
        "goals": [{"id": g.id, "title": g.title, "dead": g.dead, "desc": g.desc, "cat": g.cat, "pct": g.pct} for g in goals],
        "habits": [{"id": h.id, "name": h.name, "emoji": h.emoji, "comp": json.loads(h.comp) if h.comp else {}} for h in habits],
        "sessions": [{"id": s.id, "task": s.task, "dur": s.dur, "date": s.date.isoformat()} for s in sessions],
        "expenses": [{"id": e.id, "name": e.name, "amt": e.amt, "type": e.type_, "cat": e.cat, "date": e.date.isoformat()} for e in expenses],
        "journal": [{"id": j.id, "content": j.content, "mood": j.mood, "date": j.date.isoformat(), "words": j.words} for j in journal],
        "prefs": prefs,
        "api_key_set": api_key_set
    }

@app.post("/api/tasks")
def create_task(task: TaskCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_task = Task(user_id=str(current_user["_id"]), text=task.text, pri=task.pri, cat=task.cat)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return {"id": db_task.id, "text": db_task.text, "pri": db_task.pri, "cat": db_task.cat, "done": db_task.done}

@app.put("/api/tasks/{task_id}")
def toggle_task(task_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id, Task.user_id == str(current_user["_id"])).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_task.done = not db_task.done
    db_task.completed_at = datetime.datetime.utcnow() if db_task.done else None
    db.commit()
    return {"success": True, "done": db_task.done}

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Task).filter(Task.id == task_id, Task.user_id == str(current_user["_id"])).delete()
    db.commit()
    return {"success": True}

@app.post("/api/goals")
def create_goal(goal: GoalCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_goal = Goal(user_id=str(current_user["_id"]), title=goal.title, dead=goal.dead, desc=goal.desc, cat=goal.cat, pct=goal.pct)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@app.put("/api/goals/{goal_id}")
def update_goal(goal_id: int, pct: int = Body(...), current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == str(current_user["_id"])).first()
    if db_goal:
        db_goal.pct = pct
        db.commit()
    return {"success": True}

@app.delete("/api/goals/{goal_id}")
def delete_goal(goal_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == str(current_user["_id"])).delete()
    db.commit()
    return {"success": True}

@app.post("/api/habits")
def create_habit(habit: HabitCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_habit = Habit(user_id=str(current_user["_id"]), name=habit.name, emoji=habit.emoji, comp="{}")
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return {"id": db_habit.id, "name": db_habit.name, "emoji": db_habit.emoji, "comp": {}}

@app.put("/api/habits/{habit_id}/toggle")
def toggle_habit(habit_id: int, data: HabitToggle, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == str(current_user["_id"])).first()
    if not db_habit:
        raise HTTPException(status_code=404)
    comp = json.loads(db_habit.comp) if db_habit.comp else {}
    comp[data.date] = not comp.get(data.date, False)
    db_habit.comp = json.dumps(comp)
    db.commit()
    return {"success": True, "comp": comp}

@app.delete("/api/habits/{habit_id}")
def delete_habit(habit_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == str(current_user["_id"])).delete()
    db.commit()
    return {"success": True}

@app.post("/api/sessions")
def create_session(session: FocusSessionCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_session = FocusSession(user_id=str(current_user["_id"]), task=session.task, dur=session.dur)
    db.add(db_session)
    db.commit()
    return {"success": True}

@app.post("/api/expenses")
def create_expense(expense: ExpenseCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_exp = Expense(user_id=str(current_user["_id"]), name=expense.name, amt=expense.amt, type_=expense.type, cat=expense.cat)
    db.add(db_exp)
    db.commit()
    db.refresh(db_exp)
    return {"id": db_exp.id, "name": db_exp.name, "amt": db_exp.amt, "type": db_exp.type_, "cat": db_exp.cat, "date": db_exp.date.isoformat()}

@app.delete("/api/expenses/{expense_id}")
def delete_expense(expense_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == str(current_user["_id"])).delete()
    db.commit()
    return {"success": True}

@app.post("/api/journal")
def create_journal(entry: JournalEntryCreate, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db_entry = JournalEntry(user_id=str(current_user["_id"]), content=entry.content, mood=entry.mood, words=entry.words)
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return {"id": db_entry.id, "content": db_entry.content, "mood": db_entry.mood, "date": db_entry.date.isoformat(), "words": db_entry.words}

@app.delete("/api/journal/{entry_id}")
def delete_journal(entry_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == str(current_user["_id"])).delete()
    db.commit()
    return {"success": True}

@app.post("/api/settings")
def update_settings(prefs: dict = Body(...), current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    uid = str(current_user["_id"])
    db_pref = db.query(Settings).filter(Settings.key == "prefs", Settings.user_id == uid).first()
    if not db_pref:
        db_pref = Settings(user_id=uid, key="prefs", value=json.dumps(prefs))
        db.add(db_pref)
    else:
        db_pref.value = json.dumps(prefs)
    db.commit()
    return {"success": True}

@app.post("/api/settings/apikey")
def update_apikey(data: dict = Body(...), current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    uid = str(current_user["_id"])
    key = data.get("apiKey", "")
    db_key = db.query(Settings).filter(Settings.key == "anthropic_key", Settings.user_id == uid).first()
    if not db_key:
        db_key = Settings(user_id=uid, key="anthropic_key", value=key)
        db.add(db_key)
    else:
        db_key.value = key
    db.commit()
    return {"success": True}

@app.post("/api/chat")
async def chat_with_ai(req: ChatRequest, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db), mdb=Depends(get_mongo_db)):
    uid = str(current_user["_id"])
    db_key = db.query(Settings).filter(Settings.key == "anthropic_key", Settings.user_id == uid).first()
    if not db_key or not db_key.value:
        raise HTTPException(status_code=400, detail="API key not set")
    
    # Store user interaction in MongoDB for personalization
    query_text = req.messages[-1].content if req.messages else ""
    if query_text:
        await mdb.users.update_one(
            {"_id": current_user["_id"]},
            {"$push": {"usage_history": {"query": query_text[:200], "timestamp": datetime.datetime.utcnow()}}}
        )
    
    try:
        user_prefs = current_user.get("preferences", {})
        pref_str = json.dumps(user_prefs) if user_prefs else "No specific preferences."
        system_prompt = f"You are NEXUS AI, a brilliant personal productivity assistant. Warm, concise, and actionable (under 200 words). User name: {current_user['name']}. Preferences: {pref_str}. Help the user achieve goals."
        
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={db_key.value}"
        
        contents = []
        for m in req.messages:
            contents.append({
                "role": "model" if m.role == "assistant" else "user",
                "parts": [{"text": m.content}]
            })
            
        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents
        }
        res = requests.post(url, json=payload, headers={"Content-Type": "application/json"})
        
        if res.status_code != 200:
            if res.status_code == 429:
                return {"content": "Quota Exceeded. Please check your Gemini API billing/quota."}
            err_msg = res.json().get('error', {}).get('message', 'Unknown error')
            return {"content": f"API Error: {err_msg}"}
            
        data = res.json()
        return {"content": data['candidates'][0]['content']['parts'][0]['text']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat/insight")
def generate_insight(stats: dict = Body(...), current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    uid = str(current_user["_id"])
    db_key = db.query(Settings).filter(Settings.key == "anthropic_key", Settings.user_id == uid).first()
    if not db_key or not db_key.value:
        raise HTTPException(status_code=400, detail="API key not set")
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={db_key.value}"
        prompt = f"User name: {current_user['name']}. User stats: {stats.get('done', 0)}/{stats.get('total', 0)} tasks done, {stats.get('goals', 0)} goals active, {stats.get('focus_hours', 0)}h focus logged. Generate one powerful, personal motivational insight (2 sentences max). Be specific and impactful."
        
        payload = {"contents": [{"role": "user", "parts": [{"text": prompt}]}]}
        res = requests.post(url, json=payload)
        
        if res.status_code != 200:
            return {"content": "Failed to generate insight. Please check your Gemini API Key settings."}
            
        data = res.json()
        return {"content": data['candidates'][0]['content']['parts'][0]['text']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/journal/analyze")
def analyze_journal(data: dict = Body(...), current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    uid = str(current_user["_id"])
    db_key = db.query(Settings).filter(Settings.key == "anthropic_key", Settings.user_id == uid).first()
    if not db_key or not db_key.value:
        raise HTTPException(status_code=400, detail="API key not set")
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={db_key.value}"
        entries = data.get("entries", [])
        text = "\n\n---\n\n".join(entries)
        prompt = f"Here are recent journal entries from {current_user['name']}:\n\n{text}\n\nProvide a warm, insightful reflection in 3-4 sentences. Focus on patterns, growth, and encouragement."
        
        payload = {"contents": [{"role": "user", "parts": [{"text": prompt}]}]}
        res = requests.post(url, json=payload)
        
        if res.status_code != 200:
            return {"content": "Failed to analyze journal. Please check your Gemini API Key."}
            
        data = res.json()
        return {"content": data['candidates'][0]['content']['parts'][0]['text']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
