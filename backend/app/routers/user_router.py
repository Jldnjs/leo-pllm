from fastapi import APIRouter, Depends, status, Request, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
import os
import httpx
import json
from dotenv import load_dotenv
import uuid
from app.services.chat_service import ChatService
from app.schemas.chat_schema import SendMessageRequest

user_router = APIRouter(prefix="/user", tags=["User"])

load_dotenv()

@user_router.post("/chat/sendMessage")
async def chat(payload: SendMessageRequest, request:Request, db:Session=Depends(get_db)):
    # 세션에서 memebr_no 가져옴
    member_no = request.session.get("memebr_no")

    chat_service = ChatService()

    try:
        if chat_service.get_or_create_room(db, payload.room_id):
            title = await chat_service.make_room_title(payload.content)
            chat_service.save_chat_room(payload.room_id,member_no, title, db)
        
        chat_service.save_chat_message(payload.room_id, "USER", payload.content, db)

        llm_response = await chat_service.send_message_to_llm(payload.content)

        chat_service.save_chat_message(payload.room_id, "AI", llm_response, db)

        #db.commit()
        return llm_response

    except Exception as e:
        #db.rollback()
        print(f"[트랜잭션 롤백] 원인: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="LLM 통신 또는 DB 저장 중 오류 발생")





    