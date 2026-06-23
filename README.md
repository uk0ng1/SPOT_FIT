# SPOT FIT

SPOT FIT은 예비 창업자와 공인중개사/매물 관리자를 한 제품 안에서 연결하는 상권·매물 분석 대시보드입니다.

예비 창업자는 업종, 예산, 희망 지역을 입력해 적합 상권과 매물을 비교하고 손익분기점을 시뮬레이션할 수 있습니다. 중개사는 공실 매물을 등록하고, 창업 희망 고객의 문의와 매물 성과를 관리할 수 있습니다.

## Preview

### Main Landing
![SPOT FIT landing preview](docs/screenshots/landing.png)

### Role Selection
![Role selection preview](docs/screenshots/select-role.png)

### User Analysis Report
![User analysis report preview](docs/screenshots/user-report.png)

### Broker Dashboard
![Broker dashboard preview](docs/screenshots/broker-dashboard.png)

### Broker Property Register
![Broker property register preview](docs/screenshots/broker-register.png)

### Broker Analytics
![Broker analytics preview](docs/screenshots/broker-analytics.png)

## Features

### 예비 창업자 모드

- 창업 조건 입력: 업종, 예산, 희망 지역, 운영 형태, 우선 고려 요소 입력
- AI 상권분석 리포트: 유동인구, 경쟁 점포, 평균 임대료, 공실률 KPI 제공
- 추천 매물 비교: 상권 지도, 매물 목록, 보증금/월세/관리비/적합도 비교
- 수익 시뮬레이션: 매출, 원가율, 인건비, 월세, 관리비 기반 손익분기점 계산

### 중개사 모드

- 중개사 대시보드: 등록 매물, 신규 문의, 저장된 매물, 계약 가능 리드 확인
- 매물 등록: 매물명, 위치, 비용, 권리금, 면적, 공실 여부, 설명 입력
- 문의 고객 관리: 신규 문의, 상담 필요, 연락 완료, 계약 검토 상태 관리
- 매물 성과 분석: 조회, 저장, 문의, 업종 비율, 매물별 문의 수 시각화

## Routes

| Route | Description |
| --- | --- |
| `/` | 메인 랜딩 페이지 |
| `/select-role` | 사용자 유형 선택 |
| `/user/input` | 창업 조건 입력 |
| `/user/report` | AI 상권분석 리포트 |
| `/user/properties` | 추천 상권 및 매물 비교 |
| `/user/simulator` | 수익 시뮬레이션 |
| `/broker/dashboard` | 중개사 대시보드 |
| `/broker/register` | 매물 등록 |
| `/broker/leads` | 문의 고객 관리 |
| `/broker/analytics` | 매물 성과 분석 |

## Tech Stack

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Recharts
- Lucide React

## Project Structure

```text
src/
  routes/
    AppRoutes.tsx
  layouts/
    RootLayout.tsx
    UserLayout.tsx
    BrokerLayout.tsx
  pages/
    common/
    user/
    broker/
  components/
    common/
    user/
    broker/
  data/
    userMockData.ts
    brokerMockData.ts
  styles/
    globals.css
```

## Getting Started

```bash
npm install
npm run dev
```

PowerShell에서 `npm` 실행 정책 문제가 있으면 아래처럼 실행할 수 있습니다.

```powershell
npm.cmd run dev
```

빌드 확인:

```bash
npm run build
```

## Notes

- 현재 데이터는 제품 흐름을 보여주기 위한 mock data입니다.
- 매물 등록과 문의 상태 변경은 로컬 상태 기반의 프로토타입 동작입니다.
- 실제 서비스 연결 시 인증, DB, 파일 업로드, 지도 API, 매물/리드 API 연동이 필요합니다.
