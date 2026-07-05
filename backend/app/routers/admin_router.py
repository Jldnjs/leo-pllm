from fastapi import APIRouter, Depends, status, Body
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.auth_schema import SignUpRequest, AdminMemberResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/admin", tags=["Admin"])
auth_service = AuthService()

@router.post("/saveMember",status_code = status.HTTP_201_CREATED)
def signup(payload:SignUpRequest, db:Session = Depends(get_db)):
    return auth_service.saveMember(db, payload)

@router.get("/memberList", response_model = list[AdminMemberResponse])
def getMemberList(db:Session = Depends(get_db)):
    return auth_service.getMemberList(db)

@router.delete("/deleteMembers")
def deleteMembers(payload:dict = Body(...),db:Session = Depends(get_db)):
    member_no_list = payload.get("member_no")
    print("삭제할 회원 번호 목록:",member_no_list)
    return auth_service.deleteMembers(db, member_no_list)

@router.patch("/updateMember")
def updateMember(payload:dict = Body(...), db:Session = Depends(get_db)):
    return auth_service.updateMember(db, payload)
    