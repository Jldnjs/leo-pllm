from typing import Optional
import httpx

# 서버 구동시 생성될 싱글톤 저장소
http_client: Optional[httpx.AsyncClient] = None
