from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
import os
import httpx
import json
from dotenv import load_dotenv

user_router = APIRouter(prefix="/user", tags=["User"])

load_dotenv()
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")
OLLAMA_URL = os.getenv("OLLAMA_URL")

@user_router.post("/chat")
async def chat(request: str):

    system_prompt = "당신은 유저의 질문에 친절하게 대답하는 챗봇입니다. 답변은 한국어로만 해야합니다.JSON 포맷으로 `message`키 값에 담아서 리턴해야 합니다."
    full_prompt = f"{system_prompt}\n\n{request}"

    payload = {
        "model": OLLAMA_MODEL,
        "prompt":full_prompt,
        "format":"json",
        "stream":False
    }

    async with httpx.AsyncClient() as client:
        res = await client.post(OLLAMA_URL ,json=payload, timeout=60.0)
        result = res.json()
    
    try:
        llm_response = json.loads(result["response"])
    except json.JSONDecodeError:
        llm_response = {"message":result["response"]}
    
    return llm_response