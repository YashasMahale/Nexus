import requests
from database import SessionLocal
from models import Settings

db = SessionLocal()
item = db.query(Settings).filter(Settings.key == "gemini_api_key").first()
if item and item.value:
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={item.value}"
    res = requests.get(url)
    if res.status_code == 200:
        data = res.json()
        print("Available models:")
        for m in data.get('models', []):
            if 'generateContent' in m.get('supportedGenerationMethods', []):
                print(m['name'])
    else:
        print(f"Failed to fetch models: {res.status_code} {res.text}")
else:
    print("No API key found")
