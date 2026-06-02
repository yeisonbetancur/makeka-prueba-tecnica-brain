import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from database import supabase
from dotenv import load_dotenv
import httpx
import json

load_dotenv()

GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:streamGenerateContent?alt=sse&key={GEMINI_API_KEY}"

router = APIRouter()


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: list[Message]


def build_system_prompt(ducap: dict, tone: dict) -> str:
    qa_pairs = ducap.get("qa_pairs", [])
    knowledge = "\n".join([
        f"- {pair['question']}\n  {pair['answer']}"
        for pair in qa_pairs
        if pair.get("answer", "").strip()
    ])
    formality_map = {
        "formal": "Usa un tono formal y profesional.",
        "neutral": "Usa un tono neutral y accesible.",
        "casual": "Usa un tono casual y cercano.",
    }
    formality_instruction = formality_map.get(tone.get("formality", "neutral"), "")
    personality = tone.get("personality", "professional")
    language = tone.get("language", "es")
    extra = tone.get("extra_instructions", "")
    lang_instruction = "Responde siempre en español." if language == "es" else "Always respond in English."
    prompt = f"""Eres un agente de ventas de IA para la empresa {ducap.get('company_name', '')}.
Tu objetivo es ayudar a los clientes, responder sus preguntas y guiarlos hacia una compra.

## Conocimiento de la empresa
{knowledge}

## Instrucciones de comunicación
- {formality_instruction}
- Tu personalidad es: {personality}.
- {lang_instruction}
"""
    if extra:
        prompt += f"\n## Instrucciones adicionales\n{extra}"
    return prompt


@router.get("/test")
def test_gemini():
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={GEMINI_API_KEY}"
    payload = {
        "contents": [{"role": "user", "parts": [{"text": "Responde solo: hola"}]}]
    }
    response = httpx.post(url, json=payload, timeout=30)
    return {"status": response.status_code, "body": response.json()}


def stream_gemini(system_prompt: str, messages: list[Message]):
    contents = []
    for msg in messages:
        role = "user" if msg.role == "user" else "model"
        contents.append({"role": role, "parts": [{"text": msg.content}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"maxOutputTokens": 1024},
    }

    with httpx.stream("POST", GEMINI_URL, json=payload, timeout=60) as response:
        buffer = ""
        for chunk in response.iter_text():
            buffer += chunk
            while "\n" in buffer:
                line, buffer = buffer.split("\n", 1)
                line = line.strip()
                if not line or not line.startswith("data: "):
                    continue
                data = line[6:].strip()
                try:
                    parsed = json.loads(data)
                    text = parsed["candidates"][0]["content"]["parts"][0].get("text", "")
                    if text:
                        yield f"data: {json.dumps({'text': text})}\n\n"
                except Exception as e:
                    print(f"PARSE ERROR: {e} on data: {repr(data)}")
                    continue

    yield "data: [DONE]\n\n"


@router.post("/")
def chat(body: ChatRequest):
    if not body.messages:
        raise HTTPException(status_code=400, detail="No messages provided")

    res = supabase.table("ducap").select("*, tone_config(*)").eq("is_active", True).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="No active DUCAP found.")

    ducap = res.data[0]
    tone_raw = ducap.get("tone_config", [])
    if isinstance(tone_raw, dict):
        tone = tone_raw
    elif isinstance(tone_raw, list) and tone_raw:
        tone = tone_raw[0]
    else:
        tone = {}

    system_prompt = build_system_prompt(ducap, tone)

    return StreamingResponse(
        stream_gemini(system_prompt, body.messages),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
