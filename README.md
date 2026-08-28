# Leo AI - 사내 운영 지원 RAG 챗봇

<h2>📝 프로젝트 요약</h2>
<p>사내 기술 지침서와 운영 가이드를 기반으로 실무자의 질문에 답변하는 RAG(검색 증강 생성) 기반 AI 챗봇 서비스입니다. 외부로 데이터가 유출되면 안 되는 사내망 환경을 고려하여 <b>로컬 LLM(Ollama)</b>을 활용했으며, 프론트엔드와 백엔드를 분리해 구축했습니다. 일반적인 대화와 사내 문서 검색을 분기하는 스마트 라우팅과, 답변 대기 시간을 최소화하기 위한 스트리밍(SSE) 응답 방식을 도입했습니다.</p>

<h2>🛠 주요 기술 스택</h2>
<ul>
  <li>AI & Data: Ollama (로컬 LLM), ChromaDB (Vector DB), LangChain, SentenceTransformers</li>
  <li>Backend: FastAPI (Python), SQLAlchemy (ORM)</li>
  <li>Frontend: Next.js, React, Tailwind CSS</li>
  <li>Network & IO: Server-Sent Events (SSE), 비동기 HTTP 통신 (httpx)</li>
</ul>

<h2>💡 주요 기능 및 문제 해결</h2>
<h3>1. 인텐트 기반 스마트 라우팅 설계</h3>
<ul>
<li>
  문제점: 모든 질문을 벡터 DB(ChromaDB)에서 검색하게 되면, 가벼운 인사말이나 일상적인 대화에서도 불필요한 검색 쿼리가 발생해 리소스가 낭비됨.
</li>
  <li>
    해결 및 구현:
    <ul>
      <li>사용자의 질문을 분석해 의도를 사전 분류하는 로직 구현.</li>
      <li>"사내 규정/지침" 관련 질문일 경우에만 RAG 엔진을 경유하여 문서를 검색하고, 일상 질문은 순수 LLM으로 우회시켜 불필요한 DB 부하를 줄이고 응답 효율을 높임.</li>
    </ul>      
  </li>
</ul>
<h3>2. 한국어 특화 RAG 파이프라인 및 할루시네이션 제어</h3>
<ul>
  <li>
    문제점: 사내 지침에 없는 내용임에도 LLM이 그럴듯하게 거짓말을 꾸며내는 환각 현상 발생 가능.
  </li>
  <li>
    해결 및 구현:
    <ul>
      <li>
        LangChain을 활용해 사내 PDF 문서를 문맥이 끊기지 않도록 정교하게 청킹하여 ChromaDB에 적재.
      </li>
      <li>
        한국어 임베딩에 특화된 HuggingFace 모델(ko-sroberta-multitask)을 적용해 의미 기반 검색의 정확도 상승.
      </li>
      <li>
        프롬프트 엔지니어링을 통해 <b>"검색된 문서 내용에 없는 정보는 절대 지어내지 말고, 확인할 수 없다고 답변"</b>이라는 명확한 제약 조건을 주입하여 환각을 원천 차단함.
      </li>
    </ul>
  </li>
</ul>
<h3>
  3. SSE(Server-Sent Events)를 활용한 실시간 스트리밍 UI 구성
</h3>
<ul>
  <li>
    문제점: 로컬 LLM 특성상 답변이 완전히 생성될 때까지 기다리면 사용자가 화면에서 멈추는현상을 겪게 되어 UX가 크게 저하됨.
  </li>
  해결 및 구현:
  <ul>
    <li>
      FastAPI의 비동기 제너레이터(Async Generator)와 프론트엔드의 SSE 통신을 결합해, 글자가 생성되는 즉시 화면에 렌더링되도록 실시간 스트리밍 구현.
    </li>
    <li>
      체감 대기 시간을 극적으로 단축시킴. (Java의 Blocking I/O를 넘어선 비동기 네트워크 통신 역량 확보)
    </li>
  </ul>
</ul>
<h3>
  4. HTTP 커넥션 풀(Connection Pool) 최적화
</h3>
<ul>
  <li>문제점: LLM 서버(Ollama)로 메시지를 보낼 때마다 매번 HTTP 소켓을 열고 닫는 오버헤드 발생.</li>
  <li>
    해결 및 구현:
    <ul>
      <li>
        httpx.AsyncClient를 전역 싱글톤(Singleton)으로 구성하고 커넥션 풀을 관리하도록 리팩토링.
      </li>
      <li>
        불필요한 TCP 핸드쉐이크 과정을 줄여 백엔드 단의 성능 및 자원 관리 효율화 달성.
      </li>
    </ul>
  </li>
</ul>
