import os
from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from chromadb.utils import embedding_functions
import chromadb

def run_pdf_rag_ingest():
    pdf_filename = "leo_wiki.pdf"

    if not os.path.exists(pdf_filename):
        print(f"⚠️ PDF 파일을 찾을 수 없습니다: {pdf_filename}")
        return
    
    print(f"📁 PDF 파일 로딩: {pdf_filename}")

    reader = PdfReader(pdf_filename)

    raw_text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            raw_text += page_text + "\n" 
    
    print(f"\n 추출된 텍스트 길이: {len(raw_text)} 글자\n")

    #  LangChain Splitter를 이용해 의미 단위 청킹(Chunking)
    # chunk_size=250: 약 250자 단위로 자름
    # chunk_overlap=40: 조각과 조각 사이에 문맥이 끊기지 않게 40자씩 겹치게 만듦
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=250,
        chunk_overlap=40
    )

    chunks = text_splitter.split_text(raw_text)

    print(f"\n📄 문서가 {len(chunks)}개의 조각으로 분할되었습니다.\n")
    
    # ChromDB 연결 및 컬렉션 생성
    chrome_client = chromadb.PersistentClient(path="./chroma_storage")

    # [추가] 영어모델 대신 한국어 특화 HuggingFace 모델함수 정의
    ko_embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
        model_name = "jhgan/ko-sroberta-multitask"
    )
    
    # 초기화 후 재적재를 위해 기존서랍 있으면 삭제
    try :
        chrome_client.delete_collection(name="leo_pdf_knowledge")
    except Exception as e:
        pass
    #[추가] 한글 임베딩 함수를 매개변수로 던짐
    collection = chrome_client.get_or_create_collection(
        name="leo_pdf_knowledge",
        embedding_function = ko_embedding_fn
    )
    # collection = chrome_client.get_or_create_collection(name="leo_pdf_knowledge")

    chunk_ids = [f"pdf_chunk_{i:03d}" for i in range(1,len(chunks) + 1)]

    chunk_metadatas = [
        {"source" : pdf_filename, "chunk_no":i}
        for i in range(1,len(chunks) + 1)
    ]

    collection.add(
        documents = chunks,
        metadatas = chunk_metadatas,
        ids = chunk_ids
    )

    # ======================================================================
    # [의미 기반 검색 검증] PDF 내용이 잘 들어갔는지 테스트
    # ======================================================================
    print("\n 실무형 의미 기반 검색 검증 테스트...")
    user_question = "서버 트래픽 터져서 429 에러 나면 레디스로 뭐 처리하라고 안 했나?"
    
    results = collection.query(
        query_texts=[user_question],
        n_results=1
    )
    
    print(f"\n💬 유저 질문: '{user_question}'")
    print("▶️ AI가 PDF 조각 중 골라온 최적의 지침:")
    print(results['documents'][0][0])
    print("▶️ 출처 메타데이터:", results['metadatas'][0][0])

if __name__ == "__main__":
    run_pdf_rag_ingest()

