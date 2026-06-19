from app.core import database
import os
import json
import httpx  
import re
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from app.models.chat_models import Chat_Sessions, Chat_Message # 나중에 DB 저장 시 사용

load_dotenv()

class ChatService:
    OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")
    OLLAMA_URL = os.getenv("OLLAMA_URL")

    async def make_room_title(self, request: str) -> str:  
        system_prompt = (
        "당신은 채팅방 제목 생성 봇입니다. 유저의 질문을 보고 핵심만 파악하여 최대 10글자의 한국어 제목을 지어주세요. "
        "주의: 따옴표, 마침표, JSON 포맷, 인사말 등은 절대 넣지 말고 오직 '제목 텍스트'만 출력하세요."
        )
        messages_payload = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": request}
        ]

        payload = {
            "model": self.OLLAMA_MODEL, 
            "messages": messages_payload,
            "stream": False
        }

        try:
            async with httpx.AsyncClient() as client:
                res = await client.post(self.OLLAMA_URL, json=payload, timeout=None)
                result = res.json()
            
            message_data = result.get("message", {})
            title = message_data.get("content", "").strip()
            
            title = title.replace('"', '').replace("'", "")
            
            return title if title else "새로운 대화" 

        except Exception as e:
            print(f"제목 생성 중 에러 발생: {e}")
            return "새로운 대화"

    # json형태로 'message'라는 키값에 담아서 리턴하는 함수. /generate api방식
    async def send_message_to_llm_json(self, request: str) -> str:  
        system_prompt = (
            "당신은 유저의 질문에 친절하게 대답하는 챗봇입니다. 답변은 한국어로만 해야합니다. "
            "JSON 포맷으로 `message` 키 값에 담아서 리턴해야 합니다."
            "코드를 답변에 포함할 때는 반드시 ```python ... ``` 처럼 마크다운 백틱 문법으로 감싸서 출력."
        )
        full_prompt = f"{system_prompt}\n\n{request}"

        payload = {
            "model": self.OLLAMA_MODEL, 
            "prompt": full_prompt,
            "format": "json",
            "stream": False
        }

        async with httpx.AsyncClient() as client:
            res = await client.post(self.OLLAMA_URL, json=payload, timeout=None)
            result = res.json()
        
        response_text = result.get("response", "")
        json_match = re.search(r"\{.*\}", response_text, re.DOTALL)
        if json_match:
            try:
                llm_json = json.loads(json_match.group(0))
                return llm_json.get("message", "")
            except (json.JSONDecodeError, KeyError):
                pass
        return response_text
    
    # StreamingResponse를 사용한 답변 방식
    async def send_message_to_llm(self, request: str, room_id: str, db: Session) -> str:  
        system_prompt = (
            "당신은 유저의 질문에 친절하게 대답하는 챗봇입니다. 답변은 한국어로만 해야합니다. "
            "코드를 답변에 포함할 때는 반드시 ```python ... ``` 처럼 마크다운 백틱 문법으로 감싸서 출력."
        )

        messages_payload = [{"role": "system", "content": system_prompt}]

        past_history = self.get_chat_message_history(room_id=room_id, limit=10,db=db)
        #print(f"past_history : {past_history}")
        messages_payload.extend(past_history)

        messages_payload.append({"role": "user", "content": request})

        # full_prompt = f"{system_prompt}\n\n{request}"

        payload = {
            "model": self.OLLAMA_MODEL, 
            "messages": messages_payload,
            "stream": True
        }

        complete_answer = ""

        async with httpx.AsyncClient() as client:
            async with client.stream("POST",self.OLLAMA_URL, json=payload, timeout=None) as response:
                async for line in response.aiter_lines():
                    if line:
                        chunk_data = json.loads(line)
                        #chunk_text = chunk_data.get("response","")
                        chunk_message = chunk_data.get("message", {})
                        chunk_text = chunk_message.get("content", "")
                        if chunk_text:
                            complete_answer += chunk_text
                            safe_data = json.dumps({"text": chunk_text}, ensure_ascii=False)

                        yield f"data:{safe_data}\n\n"
                        
        self.save_chat_message(room_id,"AI",complete_answer,db)
        db.commit()

    def get_or_create_room(self,db:Session, room_id:str):
        room = db.query(Chat_Sessions).filter(Chat_Sessions.session_id == room_id).first()
        if room:
            return False
        else:
            return True


    def save_chat_room(self,room_id:str,member_no:str,title:str,db:Session) -> dict:
        new_room = Chat_Sessions(
            session_id=room_id,
            member_no=member_no,
            title=title
        )
        db.add(new_room)
        return {"success":True,"message":"채팅방 생성 성공"}

    def save_chat_message(self,room_id:str, gubun:str, message:str, db:Session) -> dict:
        new_message = Chat_Message(
            session_id=room_id,
            gubun=gubun,
            message=message
        )
        db.add(new_message)

        return {"success":True,"message":"메세지 저장 성공"}
    
    # 채팅 히스토리 가져오는 함수
    def get_chat_message_history(self, room_id:str, limit:int, db:Session) -> list:
        recent_messages = db.query(Chat_Message).filter(Chat_Message.session_id == room_id).order_by(Chat_Message.message_id.asc()).limit(limit).all()
        
        if limit:
            if recent_messages and recent_messages[0].gubun == "AI":
                recent_messages.pop(0)
        
        # llm 읽을수 있는 딕셔너리형태로 변환
        formatted_history = []
        for msg in recent_messages:
            role ="user" if msg.gubun == "USER" else "assistant"
            formatted_history.append({"role" : role, "content":msg.message})
        
        return formatted_history
    
    def get_chat_list(self,db:Session,member_no:str) -> list:
        chat_list = db.query(Chat_Sessions).filter(Chat_Sessions.member_no == member_no).order_by(Chat_Sessions.chat_date.desc()).all()
        chat_list_json = []
        for chat in chat_list:
            chat_list_json.append({
                "id": chat.session_id,
                "title": chat.title
            })
        print("chat_list_json : ", chat_list_json)
        return chat_list_json



