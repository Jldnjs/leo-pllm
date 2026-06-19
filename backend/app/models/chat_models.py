from sqlalchemy import Column, Integer, String, DateTime, Text
from app.core.database import Base
from sqlalchemy.sql import func

class Chat_Sessions(Base):
    __tablename__ = "chat_sessions"

    session_id = Column(String, primary_key=True, index=True)
    member_no = Column(Integer, nullable=False)
    title = Column(String, nullable=False)
    chat_date = Column(DateTime, nullable=False, server_default=func.now())
    
    
class Chat_Message(Base):
    __tablename__ = "chat_message"

    message_id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, nullable=False)
    gubun = Column(String, nullable=False) # 유저의 질문인지 AI의 답변인지 구분
    message = Column(Text, nullable=False)
    chat_date = Column(DateTime, nullable=False, server_default=func.now())