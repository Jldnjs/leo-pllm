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
            "당신은 제목생성봇입니다. 한국어로 유저의 질문의 제목을 만들어줘. 최대 15글자로 제한해줘."
            "JSON 포맷으로 `message` 키 값에 담아서 리턴해야 합니다."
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

    # json형태로 'message'라는 키값에 담아서 리턴하는 함수.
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
        full_prompt = f"{system_prompt}\n\n{request}"

        payload = {
            "model": self.OLLAMA_MODEL, 
            "prompt": full_prompt,
            "stream": True
        }

        complete_answer = ""

        async with httpx.AsyncClient() as client:
            async with client.stream("POST",self.OLLAMA_URL, json=payload, timeout=None) as response:
                async for line in response.aiter_lines():
                    if line:
                        chunk_data = json.loads(line)
                        chunk_text = chunk_data.get("response","")
                        complete_answer += chunk_text

                        safe_data = json.dumps({"text": chunk_text}, ensure_ascii=False)
                        yield f"data:{safe_data}\n\n"
                        
        print(f"AI : {complete_answer}")
        self.save_chat_message(room_id,"AI",complete_answer,db)
        db.commit()

    def get_or_create_room(self,db:Session, room_id:str):
        room = db.query(Chat_Sessions).filter(Chat_Sessions.session_id == room_id).first()
        if room:
            return False
        else:
            return True


    def save_chat_room(self,room_id:str,member_no:str,title:str,db:Session) -> dict:
        print(room_id)
        print(member_no)
        print(title)
        new_room = Chat_Sessions(
            session_id=room_id,
            member_no=member_no,
            title=title
        )
        db.add(new_room)
        print(new_room)

        return {"success":True,"message":"채팅방 생성 성공"}

    def save_chat_message(self,room_id:str, gubun:str, message:str, db:Session) -> dict:
        new_message = Chat_Message(
            session_id=room_id,
            gubun=gubun,
            message=message
        )
        db.add(new_message)
        print(room_id)
        print(gubun)
        print(message)

        return {"success":True,"message":"메세지 저장 성공"}