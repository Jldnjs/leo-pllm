from app.core import database
from fastapi import HTTPException, status

import json
import httpx  
import re
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.chat_models import Chat_Sessions, Chat_Message # 나중에 DB 저장 시 사용
from app.routers.retriever import retrieve_relevant_context
from app.core import client

class ChatService:
    OLLAMA_MODEL = settings.OLLAMA_MODEL
    OLLAMA_URL = settings.OLLAMA_URL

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
            # [HTTP 클라이언트 싱글톤화] 리팩토링 전
            #async with httpx.AsyncClient() as client:
            #    res = await client.post(self.OLLAMA_URL, json=payload, timeout=None)
            #    result = res.json()

            # [HTTP 클라이언트 싱글톤화] 리팩토링 후
            res = await client.http_client.post(self.OLLAMA_URL, json=payload, timeout=None)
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

        # async with httpx.AsyncClient() as client:
        #     res = await client.post(self.OLLAMA_URL, json=payload, timeout=None)
        #     result = res.json()
        res = await client.http_client.post(self.OLLAMA_URL, json=payload, timeout=None)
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
        
        # =====인텐트 분류 시작==================
        intent = await self.classify_intent(request)

        if intent == "WIKI":
            print(f"🎯 [라우팅 시그널] 사내 규정 질문 감지 -> RAG 엔진(ChromaDB) 가동")
            context_documents = retrieve_relevant_context(query_text=request, n_results=1)
            
            # 📌 [프롬프트 엔지니어링 최적화] 로컬 모델이 무한 루프 안 돌도록 지시사항 명확화
            system_prompt = f"""너는 Leopard 테크팀의 사내 백엔드 운영 지원 챗봇이야.
            제공된 [사내 지침서] 내용을 기반으로 유저의 질문에 친절하게 답변해줘.

            ⚠️ 답변 규칙:
            1. 반드시 아래 [사내 지침서]에 명시된 팩트만을 근거로 답변해야 해.
            2. 만약 [사내 지침서] 내용을 아무리 뒤져봐도 유저가 질문한 내용과 관련된 지침이 전혀 없다면, 억지로 거짓말을 지어내지 마라. 대신 딱 한 문장으로 "제가 가진 사내 가이드북 지침에서는 관련된 정보를 찾을 수 없습니다. 팀장님이나 시니어 개발자분께 확인을 요청해 주세요." 라고 정중하게 답변을 끝마쳐줘.

            [사내 지침서]:
            {context_documents}

            유저 질문: {request}
            답변:"""
        else:
            print(f"🌐 [라우팅] 일반/일상 질문 감지 -> RAG 우회, 순수 LLM 처리")
            system_prompt = (
                "당신은 유저의 질문에 친절하게 대답하는 챗봇입니다. 답변은 한국어로만 해야합니다. "
                "코드를 답변에 포함할 때는 반드시 ```python ... ``` 처럼 마크다운 백틱 문법으로 감싸서 출력."
            )

        # =====인텐트 분류 끝=====================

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

        # async with httpx.AsyncClient() as client:
        #     async with client.stream("POST",self.OLLAMA_URL, json=payload, timeout=None) as response:
        #         async for line in response.aiter_lines():
        async with client.http_client.stream("POST",self.OLLAMA_URL, json=payload, timeout=None) as response:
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
        #print("chat_list_json : ", chat_list_json)
        return chat_list_json

    async def classify_intent(self, user_message:str) -> str:
        """
            [인텐트 라우터 검문소]
            유저의 질문이 '사내 가이드북/에러 가이드' 관련인지(WIKI),
            '일상대화/일반지식' 관련인지(GENERAL) 분류하는 함수
        """
        classification_propt = f"""너는 입력된 문장의 의도(Intent)를 분류하는 백엔드 라우팅 시스템이야.
                            다음 유저의 질문을 분석해서, 질문이 '회사 규정, 배포 프로세스, Git 브랜치 규칙, 결제 API 에러 대응'처럼 
                            [사내 지침서나 시스템 매뉴얼에 관련한 구체적인 질문]이라면 오직 'WIKI'라고만 답해라.
                            반면, '인사말, 맞춤법 검사, 일상적인 대화, 일반적인 프로그래밍 기초 상식'에 대한 질문이라면 
                            오직 'GENERAL'이라고만 답해라.
                            설명, 마침표, 기호 등 아무것도 붙이지 말고 오직 단어 딱 하나만 반환해라. (WIKI 또는 GENERAL)
                            유저 질문: "{user_message}"
                            의도 분류 결과:"""
        payload = {
            "model":self.OLLAMA_MODEL,
            "messages":[{"role":"user","content":classification_propt}],
            "stream":False,
            "options":{
                "temperature": 0.7,        # 📌 0.3도 낮다! 0.7로 올려서 대화의 유연성 확보 (뇌 가두리 탈출)
                "repeat_penalty": 1.5,     # 📌 반복 벌점을 1.5로 개빡세게 올려서 똑같은 말 반복 차단
                "repeat_last_n": 64,       # 📌 최근 64개 토큰을 감시하면서 중복 필터링
                "top_p": 0.9
            }
        }

        try:
            # async with httpx.AsyncClient() as client:
            #     response = await client.post(self.OLLAMA_URL, json=payload, timeout=5.0)
            response = await client.http_client.post(self.OLLAMA_URL, json=payload, timeout=5.0)
            if response.status_code == 200:
                result = response.json()
                intent_result = result.get("message",{}).get("content","").strip()
                if "WIKI" in intent_result.upper():
                    return "WIKI"
            return "GENERAL"
        except Exception as e:
            print("[인텐트 분류 오류]", e)
            return "GENERAL"

    async def delete_chat_room(self, room_id:str, db):
        if not room_id:
            raise HTTPException(status_code=400, detail="room_id가 없습니다.")
        room = db.query(Chat_Sessions).filter(Chat_Sessions.session_id == room_id).first()
        if not room:
            raise HTTPException(status_code=404, detail="해당 채팅방을 찾을 수 없습니다.")

        try:
            # 1. 채팅 메시지 먼저 일괄 삭제 (메시지가 없어도 에러 없이 0건 삭제됨)
            db.query(Chat_Message).filter(Chat_Message.session_id == room_id).delete(synchronize_session=False)
            # 2. 채팅방 삭제
            db.delete(room)
            db.commit()
            return{
                "success":True,
                "message":"해당 채팅방이 성공적으로 삭제되었습니다."
            }
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,detail=str(e))
        


        





