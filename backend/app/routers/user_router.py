from fastapi import APIRouter, Depends, status, Request, HTTPException,Body
from fastapi.responses import StreamingResponse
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
    # 세션에서 member_no 가져옴
    user_info = request.session.get("user")
    member_no = user_info.get("member_no")

    if not member_no:
        # 세션이 없으면 에러를 뱉도록 방어 로직 추가
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
        
    chat_service = ChatService()

    try:
        #테스트용 임시 주석
        if chat_service.get_or_create_room(db, payload.room_id):
            title = await chat_service.make_room_title(payload.content)
            chat_service.save_chat_room(payload.room_id,member_no, title, db)
        
        chat_service.save_chat_message(payload.room_id, "USER", payload.content, db)
        db.commit()

        return StreamingResponse(
            chat_service.send_message_to_llm(payload.content, payload.room_id, db),
            media_type="text/event-stream"
        )
    except Exception as e:
        db.rollback()
        print(f"[트랜잭션 롤백] 원인: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="LLM 통신 또는 DB 저장 중 오류 발생")

@user_router.get("/chat/list")
async def get_chat_list(request:Request, db:Session = Depends(get_db)):
    chat_service = ChatService()

    user_info = request.session.get("user")
    member_no = user_info.get("member_no")
    if not member_no:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    
    chat_list = chat_service.get_chat_list(db, member_no)
    return chat_list

@user_router.get("/chat/message/{roomId}")
def get_chat_message(roomId:str, db:Session=Depends(get_db)):
    chat_service = ChatService()

    chat_message_list = chat_service.get_chat_message_history(roomId,None,db)

    return chat_message_list

@user_router.delete("/chat/deleteChatRoom/{room_id}")
async def delete_chat_room(room_id:str, db:Session=Depends(get_db)):
    print("삭제할 채팅방",room_id)
    chat_service = ChatService()
    return await chat_service.delete_chat_room(room_id,db)
    