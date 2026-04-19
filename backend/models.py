from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import declarative_base
import datetime

Base = declarative_base()

class Task(Base):
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    text = Column(String, index=True)
    pri = Column(String, default="med")
    cat = Column(String, default="General")
    done = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

class Goal(Base):
    __tablename__ = "goals"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    title = Column(String)
    dead = Column(String)
    desc = Column(String)
    cat = Column(String)
    pct = Column(Integer, default=0)

class Habit(Base):
    __tablename__ = "habits"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    name = Column(String)
    emoji = Column(String)
    comp = Column(String) # JSON string for completion map {"2023-10-10": true}

class FocusSession(Base):
    __tablename__ = "focus_sessions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    task = Column(String)
    dur = Column(Integer)
    date = Column(DateTime, default=datetime.datetime.utcnow)

class Expense(Base):
    __tablename__ = "expenses"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    name = Column(String)
    amt = Column(Float)
    type_= Column("type", String) # using type_ to avoid python keyword
    cat = Column(String)
    date = Column(DateTime, default=datetime.datetime.utcnow)

class JournalEntry(Base):
    __tablename__ = "journal_entries"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="legacy")
    content = Column(String)
    mood = Column(String)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    words = Column(Integer)

class Settings(Base):
    __tablename__ = "settings"
    user_id = Column(String, primary_key=True, index=True, default="legacy")
    key = Column(String, primary_key=True, index=True)
    value = Column(String)
