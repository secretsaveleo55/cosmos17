# FinStat — 기업 재무정보 조회 시스템

금융위원회 공공데이터 API(GetFinaStatInfoService_V2)를 활용한 기업 재무정보 웹 조회 시스템입니다.

---

## 📁 프로젝트 구조

```
finstat/
├── index.html   ← 메인 HTML 구조 (히어로 / 검색폼 / 결과 테이블 / API 명세)
├── style.css    ← 다크 테마 스타일 (CSS 변수 / 반응형 / 애니메이션)
├── app.js       ← API 연동 · 파라미터 빌드 · 테이블 렌더링 · 다운로드
└── README.md    ← 이 문서
```

---

## 🚀 실행 방법

### 방법 1 — VS Code Live Server (권장)
1. VS Code에서 프로젝트 폴더를 엽니다.
2. Extensions(`Ctrl+Shift+X`) → **Live Server** 검색 → 설치
3. `index.html` 파일을 열고 우측 하단 **Go Live** 클릭

### 방법 2 — Node.js http-server
```bash
npm install -g http-server
http-server . -p 5500 --cors
# 브라우저: http://localhost:5500
```

### 방법 3 — Python 내장 서버
```bash
python -m http.server 5500
# 브라우저: http://localhost:5500
```

---

## 🔑 API 정보

| 항목 | 내용 |
|------|------|
| 제공기관 | 금융위원회 |
| Base URL | `https://apis.data.go.kr/1160100/service/GetFinaStatInfoService_V2` |
| 인증방식 | Query Parameter (`serviceKey`) |
| 응답 형식 | JSON + XML |
| 일일 트래픽 | 엔드포인트당 10,000건 |

---

## 📋 지원 엔드포인트 (3종)

### 01. 요약재무제표 — `/getSummFinaStat_V2`
법인등록번호, 사업연도를 통해 **매출금액·영업이익·총자산** 등 핵심 재무지표를 조회합니다.

| 파라미터 | 필수 | 설명 |
|----------|------|------|
| `crno` | 선택\* | 법인등록번호 (13자리) |
| `bizYear` | 선택\* | 사업연도 (4자리) |
| `fnclDcd` | 선택 | 재무제표구분 (1:연결, 2:별도) |

주요 응답 필드: `fnclDcdNm`, `thstrmSaleAmt`, `thstrmBzopPft`, `thstrmTastAmt`, `thstrmNprofAmt`, `frmtrmSaleAmt`

---

### 02. 재무상태표 — `/getBs_V2`
법인등록번호, 사업연도를 통해 **전분기·전기 계정과목금액** 등을 조회합니다.

| 파라미터 | 필수 | 설명 |
|----------|------|------|
| `crno` | 선택\* | 법인등록번호 (13자리) |
| `bizYear` | 선택\* | 사업연도 (4자리) |
| `acntId` | 선택 | 계정과목 ID |

주요 응답 필드: `acitNm`, `thstrmAcitAmt`, `frmtrmAcitAmt`, `bfefrmtrmAcitAmt`, `fnclDcdNm`

---

### 03. 손익계산서 — `/getIncoStat_V2`
법인등록번호, 사업연도를 통해 **당분기·당기·전기 계정과목금액** 등을 조회합니다.

| 파라미터 | 필수 | 설명 |
|----------|------|------|
| `crno` | 선택\* | 법인등록번호 (13자리) |
| `bizYear` | 선택\* | 사업연도 (4자리) |
| `acntId` | 선택 | 계정과목 ID |

주요 응답 필드: `acitNm`, `thstrmQrtAcitAmt`, `thstrmAcitAmt`, `frmtrmQrtAcitAmt`, `frmtrmAcitAmt`

> \* `crno` 또는 `bizYear` 중 최소 하나 이상 입력 필요

---

## ✨ 주요 기능

| 기능 | 설명 |
|------|------|
| **3종 API 탭** | 요약재무제표 / 재무상태표 / 손익계산서 탭 전환 |
| **동적 입력 필드** | 선택 API에 따라 `fnclDcd` / `acntId` 입력 필드 자동 전환 |
| **입력 검증** | 법인등록번호 13자리, 사업연도 4자리 형식 검사 |
| **페이지네이션** | 전체 결과 페이지 단위 탐색 |
| **숫자 포맷** | 금액 데이터 천 단위 구분 · 양수/음수 색상 구분 |
| **JSON 다운로드** | 현재 페이지 결과를 `.json` 파일로 저장 |
| **CSV 다운로드** | Excel 호환 BOM 포함 `.csv` 파일로 저장 |
| **반응형** | 모바일 / 태블릿 / 데스크톱 지원 |

---

## ⚠️ CORS 해결 방법

브라우저에서 공공데이터포털 API를 직접 호출하면 CORS 오류가 발생할 수 있습니다.

### 옵션 A — Chrome 확장 프로그램
`Allow CORS: Access-Control-Allow-Origin` 확장 설치 후 활성화 (개발·테스트 용도)

### 옵션 B — Node.js 프록시 서버

```bash
npm install express http-proxy-middleware
```

```js
// proxy.js
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
app.use(express.static('.'));   // 정적 파일 서빙
app.use('/proxy', createProxyMiddleware({
  target: 'https://apis.data.go.kr',
  changeOrigin: true,
  pathRewrite: { '^/proxy': '' },
}));

app.listen(5500, () => console.log('http://localhost:5500'));
```

`app.js`의 `BASE_URL`을 다음으로 변경:
```js
const BASE_URL = '/proxy/1160100/service/GetFinaStatInfoService_V2';
```

```bash
node proxy.js
```

---

## 🛠 기술 스택

- **HTML5** — 시맨틱 마크업
- **CSS3** — Custom Properties · Grid · Flexbox · 애니메이션
- **Vanilla JS ES2020** — 외부 라이브러리 없음
- **Fetch API** — 비동기 HTTP 요청
- **DOMParser** — XML 응답 폴백 파싱

---

## 📄 데이터 출처

공공데이터포털 · 금융위원회 — 기업 재무정보 상세설명  
https://www.data.go.kr
