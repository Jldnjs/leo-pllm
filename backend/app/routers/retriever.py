import chromadb
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from chromadb.utils import embedding_functions

rag_router = APIRouter(prefix="/api/rag", tags=["RAG"])

# ChromaDB 디렉토리 연결
CHROMA_PATH = "../chroma_storage"
chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)

#[수정] sentence-transformers 라이브러리의 EmbeddingFunction 사용 (인젝터와 같은 한글임베딩 모델 함수)
ko_embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name = "jhgan/ko-sroberta-multitask"
)   

# 생성한 컬렉션 명과 일치해야함
COLLECTION_NAME = "leo_pdf_knowledge"

#[수정] 불러올때도 한글모델 규격으로 연동 명시
try:
    collection = chroma_client.get_or_create_collection(
        name=COLLECTION_NAME,
        embedding_function = ko_embedding_fn
    )
    #collection = chroma_client.get_collection(name=COLLECTION_NAME)
except Exception as e:
    collection = None
    raise HTTPException(status_code=500, detail=f"컬렉션 로드 실패 : {e}")

#Request 규격 설계
class QueryRequest(BaseModel):
    question: str
    n_results: int = 1 # 가져올 텍스트 조각 수 (Top-K)

# ==========================================
# [핵심 비즈니스 로직] 서랍장에서 필요한 책 꺼내기
# ==========================================

def retrieve_relevant_context(query_text:str, n_results: int=1)->str:
    """
    유저 질문을 받아 Vector DB에서 유사도가 가장 높은 문서 조각을 꺼내고
    하나의 문자열 컨텍스트로 포맷팅해주는 핵심 함수
    
    query: 사용자의 질문
    n_results: 상위 몇개의 문서를 참고할지
    """
    if not collection:
        return "가이드북 데이터베이스가 초기화되지 않았습니다."

    #ChromaDB에 의미기반 유사도 쿼리(select)
    results = collection.query(
        query_texts = [query_text],
        n_results= n_results
    )

    # 꺼내온 결과에서 텍스트 조각 리스트 추출
    documents = results.get("documents",[[]])[0]
    metadatas = results.get("metadatas",[[]])[0]

    if not documents:
        return "관련된 참고 지침을 찾지 못했습니다."
    
    # 꺼낸 조각 문자열로 포맷팅
    context_str = ""
    for i, (doc, meta) in enumerate(zip(documents, metadatas),1):
        context_str += f"[참고 조각 {i}] (출처: {meta.get('source', 'unknown')}):\n{doc}\n\n"
    
    return context_str.strip()


@rag_router.post("/search")
async def serarch_vector_db(payload: QueryRequest):
    if not collection:
        raise HTTPException(status_code=500, detail = "벡터 DB 초기화 실패")

    try:
        formatted_context = retrieve_relevant_context(
                query_text=payload.question,
                n_results=payload.n_results
            )
        return {
            "success":True,
            "query":payload.question,
            "retrieved_context":formatted_context
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    