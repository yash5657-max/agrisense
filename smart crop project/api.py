import os
import pickle
import joblib
import numpy as np
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

# Load GEMINI_API_KEY from .env file automatically
load_dotenv()

app = FastAPI(title="AgriSense API", version="1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://agrisense-six-delta.vercel.app",
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
   

# 1. Load trained Random Forest model
MODEL_PATH = os.path.join(os.path.dirname(__file__), "crop_model.pkl")

def load_model(path: str):
    try:
        return joblib.load(path)
    except Exception:
        with open(path, "rb") as f:
            return pickle.load(f)

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"crop_model.pkl not found at {MODEL_PATH}")

model = load_model(MODEL_PATH)

# 2. Initialize Gemini client (reads GEMINI_API_KEY from .env or environment)
gemini_client = None
if os.getenv("GEMINI_API_KEY"):
    gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# --- Schemas ---
class SoilInput(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float

class ChatRequest(BaseModel):
    message: str
    lang: str = "en"  # "en", "mr", "hi", "gu", or "ta"

LANG_MAP = {
    "en": "English",
    "mr": "Marathi (मराठी)",
    "hi": "Hindi (हिन्दी)",
    "gu": "Gujarati (ગુજરાતી)",
    "ta": "Tamil (தமிழ்)",
}

# --- Routes ---
@app.get("/")
def health_check():
    return {"status": "ok", "service": "AgriSense FastAPI Backend"}

@app.post("/predict")
def predict_crop(data: SoilInput):
    try:
        features = pd.DataFrame(
            [[
                data.N,
                data.P,
                data.K,
                data.temperature,
                data.humidity,
                data.ph,
                data.rainfall,
            ]],
            columns=["N", "P", "K", "temperature", "humidity", "ph", "rainfall"],
        )

        # Get probabilities for top 3 crops
        if hasattr(model, "predict_proba"):
            probs = model.predict_proba(features)[0]
            classes = model.classes_
            top_indices = np.argsort(probs)[::-1][:3]
            recommendations = [
                {
                    "crop": str(classes[i]),
                    "confidence": round(float(probs[i]) * 100, 2),
                }
                for i in top_indices
            ]
            return {
                "recommended_crop": recommendations[0]["crop"],
                "confidence": recommendations[0]["confidence"],
                "top_3": recommendations,
            }
        else:
            pred = model.predict(features)[0]
            return {
                "recommended_crop": str(pred),
                "confidence": 100.0,
                "top_3": [{"crop": str(pred), "confidence": 100.0}],
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/chat")
def chat_with_gemini(req: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not set in .env or environment variables.",
        )

    global gemini_client
    if gemini_client is None:
        gemini_client = genai.Client(api_key=api_key)

    try:
        reply_lang = LANG_MAP.get(req.lang, "English")
        response = gemini_client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=req.message,
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are AgriSense Assistant, a helpful agricultural advisor for Indian farmers. "
                    "Reply in 2 to 3 short, practical sentences. "
                    "If the user writes in a specific language or asks you to speak in Marathi, Hindi, Gujarati, Tamil, or any other language, "
                    f"ALWAYS reply in that requested language. Otherwise, default to {reply_lang}."
                ),
                temperature=0.3,
                max_output_tokens=200,
            ),
        )
        return {"reply": response.text}
    except Exception as e:
        print("GEMINI ERROR:", repr(e))
        raise HTTPException(status_code=500, detail=f"Gemini error: {str(e)}")