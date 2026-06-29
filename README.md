# SPOT FIT

춘천 상권 데이터를 기반으로 창업 조건에 맞는 상가 입지를 추천하고, 선택한 매물의 수익성을 시뮬레이션한 뒤 최종 입지 리포트까지 확인할 수 있는 창업 입지 분석 서비스입니다.

## 서비스 흐름

1. 희망 업종, 월세, 보증금, 매장 면적, 고객층, 층수 등 창업 조건을 입력합니다.
2. 조건과 후보 매물을 비교해 입지 적합도 점수와 추천 순위를 확인합니다.
3. 매물별 임대 조건, 추천 이유, 주변 상권 정보를 비교합니다.
4. 선택한 매물 기준으로 수익성 시뮬레이션을 진행합니다.
5. 추천 결과와 BEP 계산 결과를 종합한 입지 리포트를 생성합니다.

## 주요 기능

- 창업 조건 기반 매물 추천
- 추천 점수, 추천 순위, 추천 이유 제공
- 매물별 임대 조건과 주변 상권 정보 비교
- 선택 매물 기준 수익성 시뮬레이션
- 보수, 기준, 낙관 시나리오별 손익 비교
- Gemini API 연동 기반 입지 리포트 생성
- API 장애 또는 키 미설정 시 로컬 요약 리포트 fallback 제공

## 화면 미리보기

### 1. 랜딩 화면

서비스의 전체 흐름을 한눈에 보여주고, 입지 추천 프로세스로 바로 진입할 수 있는 첫 화면입니다.

![랜딩 화면](docs/screenshots/landing.png)

### 2. 입지 조건 입력

희망 업종, 월세, 보증금, 매장 면적, 주요 고객층, 선호 층수, 입지 우선 조건을 입력합니다. 입력값은 추천 점수 산정과 후보 매물 비교 기준으로 사용됩니다.

![입지 조건 입력](docs/screenshots/input.png)

### 3. 추천 매물 비교

조건에 맞는 후보 매물을 입지 적합도 순으로 보여줍니다. 매물 카드에서 보증금, 월세, 관리비, 권리금, 면적, 주차 가능 여부, 추천 점수를 함께 비교할 수 있습니다.

![추천 매물 비교](docs/screenshots/properties.png)

### 4. 수익성 시뮬레이션

선택한 매물의 월세, 보증금, 관리비, 권리금 등을 기준으로 객단가, 예상 고객 수, 영업일 수를 입력해 수익성을 계산합니다. 보수, 기준, 낙관 시나리오별 예상 순이익과 BEP를 비교합니다.

![수익성 시뮬레이션](docs/screenshots/simulator.png)

### 5. AI 입지 리포트

추천 매물 TOP 3, 상권 정보, 수익성 시뮬레이션 결과를 종합해 창업 검토용 입지 리포트를 생성합니다.

![AI 입지 리포트](docs/screenshots/report.png)

## 화면 경로

| 경로 | 설명 |
| --- | --- |
| `/` | 랜딩 화면 |
| `/user/input` | 입지 조건 입력 |
| `/user/properties` | 추천 매물 비교 |
| `/user/simulator` | 수익성 시뮬레이션 |
| `/user/report` | AI 입지 리포트 |

## 기술 스택

- Frontend: React, TypeScript, Vite
- Backend: FastAPI
- Styling: CSS Modules / CSS
- Chart: Recharts
- AI Report: Gemini API
- Data: 춘천 상가 매물 가상 데이터, 관광지 및 상권 이용자 데이터, 상권 매출 참고 데이터

## 실행 방법

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 환경 변수

### Frontend

```env
VITE_API_BASE_URL=http://localhost:8000
```

### Backend

```env
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

## 주요 API

- `GET /health`: 서버 상태 확인
- `POST /api/recommend`: 조건 기반 매물 추천
- `POST /api/simulation/bep`: 수익성 및 BEP 계산
- `POST /api/ai/location-summary`: 최종 입지 리포트 생성

## 데이터 사용 원칙

- 매물 카드와 매물 상세 기본 정보에는 예상 매출을 표시하지 않습니다.
- 예상 매출, 예상 순이익, BEP는 수익성 시뮬레이션 화면에서만 계산합니다.
- 상권 매출 데이터는 개별 매장의 예상 매출 계산에 직접 사용하지 않고, 지역 상권 규모 참고 정보로만 사용합니다.
- `.env` 파일과 API 키는 저장소에 포함하지 않습니다.
