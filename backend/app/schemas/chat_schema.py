from pydantic import BaseModel

class SendMessageRequest(BaseModel):
    room_id: str
    content: str
