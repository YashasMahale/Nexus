import google.generativeai as genai
from database import SessionLocal
from models import Settings

db = SessionLocal()
item = db.query(Settings).filter(Settings.key == "anthropic_key").first()
if item and item.value:
    genai.configure(api_key=item.value)
    print("Models supporting generateContent:")
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(m.name)
else:
    print("No API key found in DB")
