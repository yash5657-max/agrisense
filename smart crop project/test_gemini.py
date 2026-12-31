import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
print("Key loaded:", bool(api_key), "Starts with:", api_key[:6] if api_key else None)

client = genai.Client(api_key=api_key)
response = client.models.generate_content(
    model="gemini-2.5-flash-lite",
    contents="Say hello in one sentence.",
)
print("SUCCESS:", response.text)