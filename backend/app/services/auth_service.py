from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user_model import User
from app.schemas.auth_schema import SignUpRequest
from app.core.security import verify_password, create_access_token, get_password_hash
from datetime import date

class AuthService:
    
    def login(self, email:str , password:str, db:Session):
        
        user = db.query(User).filter(User.email == email).first()
        isSuccess = True
        print(f"user : {user}")
        if not user:
            isSuccess = False
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        
        if not verify_password(password, user.password):
            isSuccess = False
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid password")
        
        token_data = {
            "sub":user.email,
            "role":user.role
        }
        access_token = create_access_token(data=token_data)

        return {"success": isSuccess,
                "access_token":access_token,
                "token_type" : "bearer",
                "user":{
                    "member_no": user.member_no,
                    "email" : user.email,
                    "role" : user.role,
                    "name" : user.name
                }}
    
    def saveMember(self, db:Session,payload:SignUpRequest) -> dict:
        existing_user = db.query(User).filter(User.email == payload.email).first()
        #print(f"existing_user : {existing_user}")
        print(f"payload : {payload}")

        if existing_user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")
        try:
            hashed_password = get_password_hash(payload.password)

            # 스키마 데이터를 바탕으로 DB에 저장될 모델 인스턴스 조립
            new_user =  User(
                email = payload.email,
                password = hashed_password,
                name = payload.name,
                mobile = payload.mobile,
                role = payload.role,
                start_date = date.today()
            )

            # DB 영속화
            db.add(new_user)
            db.commit()
            db.refresh(new_user)

            return {"success": True,
                    "message": "신규 멤버가 성공적으로 등록되었습니다.",
                    "user":{
                        "email" : new_user.email,
                        "role" : new_user.role
                    }}
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


    def getMemberList(self, db:Session):
        results = db.query(User.member_no, User.name, User.email, User.role, User.mobile, User.is_active, User.start_date, User.end_date).all() 
        #print(f"results : {results}")
        if not results:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
        
        return results
    
    def deleteMembers(self, db:Session, member_no_list:list):
        if not member_no_list or not isinstance(member_no_list, list):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid member_no list")
        try:
            delete_count = db.query(User).filter(User.member_no.in_(member_no_list)).delete(synchronize_session=False)
            db.commit()
            return {"success": True,
                    "message": f"{delete_count}명의 회원이 성공적으로 삭제되었습니다.",
                    "delete_count":delete_count}
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    def updateMember(self, db:Session, payload:dict):
        member_no = payload.get("member_no")
        if not member_no:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Member not found")

        user = db.query(User).filter(User.member_no == member_no).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
        
        try:
            if "name" in payload:
                user.name = payload["name"]
            if "email" in payload:
                user.email = payload["email"]
            if "mobile" in payload:
                user.mobile = payload["mobile"]
            if "is_active" in payload:
                user.is_active = payload["is_active"]
            
            db.commit()
            db.refresh(user)

            return{
                "success":True,
                "message":"회원정보가 성공적으로 수정되었습니다."
            }
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))