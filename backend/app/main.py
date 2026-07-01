from fastapi import FastAPI, HTTPException, Depends, Request
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from contextlib import asynccontextmanager
import httpx
from app.core import client

from app.services.auth_service import AuthService
from app.schemas.auth_schema import LoginRequest
from app.core.database import get_db
from app.routers.admin_router import router
from app.routers.user_router import user_router
from app.routers.retriever import rag_router

@asynccontextmanager
async def lifespan(app:FastAPI):
    # 서버 시작
    client.http_client = httpx.AsyncClient(
        timeout=httpx.Timeout(60.0, connect=10.0),
        limits = httpx.Limits(max_keepalive_connections=20, max_connections = 100)
    )

    print("전역 HTTP클라이언트 커넥션 풀 생성완료")

    yield #이 시점동안 fastapi서버 실행

    # 서버 종료
    if client.http_client:
        await client.http_client.aclose()
        print("전역 HTTP클라이언트 커넥션 풀 종료")


app = FastAPI(lifespan=lifespan)
auth_service = AuthService()

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    SessionMiddleware, 
    secret_key="leo-pllm-secret-key-abcde",  # 암호화용 비밀키 (아무렇게나 길게 적으셔도 됩니다!)
    session_cookie="SESSION"                 # 브라우저에 생성될 세션 쿠키 이름
)

@app.get("/")
async def root():
    return {"message": "Leo LLM is running!"}

@app.post("/login")
async def login(data: LoginRequest, request: Request, db: Session = Depends(get_db)):

    result = auth_service.login(data.email, data.password,db)
    if result["success"]:
        print("로그인 성공")
        request.session["user"] = result["user"]
        return result
    print("로그인실패")
    raise HTTPException(status_code=401, detail=result["message"])

@app.post("/logout")
async def logout(request:Request):
    request.session.clear()
    return {"message":"로그아웃 되었습니다."}

app.include_router(router)
app.include_router(user_router)
app.include_router(rag_router)