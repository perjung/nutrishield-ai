# NutriShield AI (Health Supplement Ad Verifier) Backend

NutriShield AI는 건강기능식품의 광고 문구를 입력받아 식약처 공공데이터를 기준으로 기능성 원료의 적절성 및 허위·과대 광고(부당광고) 위험도를 분석하고 교정안을 제시하는 AI 기반 광고 문구 사전 검토 보조 도구입니다.

---

## 1. 프로젝트 소개
건강기능식품은 약사법이 아닌 건강기능식품에 관한 법률에 의거하여 인정된 원료와 기능성 범위 내에서만 광고 표현을 사용할 수 있습니다. 본 서비스는 식약처 품목제조신고 데이터 및 기능성 원료 인정 현황 공공데이터를 기반으로, 광고 표현이 인정된 기능성 범위를 초과하는지 여부나 질병 치료/예방 오인 가능성을 1차 키워드 탐지 및 2차 Gemini AI 분석을 통해 판단해 줍니다.

---

## 2. 사용 데이터
본 서비스는 다음 공공데이터 API 및 정제된 데이터셋을 사용합니다.
- **C003 건강기능식품 품목제조신고(원재료)**: 각 제품의 품목제조보고번호, 제품명, 원재료명(RAWMTRL_NM), 주된 기능성 정보
- **I-0040 건강기능식품 기능성 원료인정 현황**: 식약처에서 공식 인정한 기능성 원료명, 인정번호, 기능성 내용, 섭취량 및 주의사항

---

## 3. 설치 및 실행 방법

### 의존성 설치
Windows 환경 및 기타 환경에서 아래 명령어를 사용하여 의존성 패키지를 설치합니다.
```bash
npm install
```

> [!NOTE]
> **Windows PowerShell 보안 오류 발생 시 대처법**
> Windows PowerShell 환경에서 보안 정책이나 별칭 오류로 `npm` 실행에 실패하는 경우, 아래와 같이 명시적으로 `.cmd` 확장자를 붙여 실행해 주시기 바랍니다.
> ```powershell
> npm.cmd install
> ```

### 개발 서버 구동 (Nodemon 기반)
```bash
npm run dev
```

> [!NOTE]
> **Windows PowerShell에서 실행이 막힐 시**
> ```powershell
> npm.cmd run dev
> ```

---

## 4. 환경 변수 설정 (`.env`)
프로젝트 루트 디렉토리에 `.env` 파일을 생성하고 아래 형식을 채워 넣습니다. (기본값 설정 완료)

```env
PORT=3000
FOODSAFETY_API_KEY=식품안전나라_API_KEY
GEMINI_API_KEY=Gemini_API_KEY
GEMINI_MODEL=gemini-1.5-flash
DB_PATH=./src/db/nutrishield.db
```
- `FOODSAFETY_API_KEY`: 식품안전나라(foodsafetykorea.go.kr)에서 발급받은 인증키
- `GEMINI_API_KEY`: Google AI Studio에서 발급받은 Gemini API 키

---

## 5. API 엔드포인트 명세

### 1) 서버 상태 확인 (Health Check)
- **Method / Path**: `GET /`
- **Response**:
  ```json
  { "message": "NutriShield AI Backend is running" }
  ```

### 2) 공공데이터 로컬 엑셀 파일 임포트 (추천 시연 흐름)
> [!IMPORTANT]
> 서비스 시연 및 테스트 환경에서는 아래의 `import/all` API를 실행하여 정제된 콜랩 가공 엑셀 데이터를 먼저 데이터베이스에 로드하는 방식을 강력히 권장합니다.

- **Method / Path**: `POST /api/data/import/all`
- **Description**: `data/` 폴더 내에 배치한 `c003_selected_raw_material_1000.xlsx`, `functional_ingredient_I0040_cleaned.xlsx`, `c003_i0040_matching_result.xlsx` 3개 엑셀 파일을 일괄 읽어와 데이터베이스에 적재합니다.
- **Response**:
  ```json
  {
    "message": "All Excel files imported successfully",
    "c003Count": 1000,
    "i0040Count": 560,
    "matchCount": 1000
  }
  ```
- **개별 임포트 API**:
  - `POST /api/data/import/c003`: C003 원재료 엑셀 파일 적재
  - `POST /api/data/import/i0040`: I-0040 기능성원료 엑셀 파일 적재
  - `POST /api/data/import/matching-result`: 사전 매칭 결과 엑셀 파일 적재

### 3) 공공데이터 실시간 API 동기화
식품안전나라 오픈API를 HTTPS를 통해 실시간 호출하여 데이터를 수집합니다.
- **Method / Path**: `POST /api/data/sync/c003`
  - **Description**: C003 API에서 1,000건을 실시간 수집하여 `product_raw_materials`에 저장
- **Method / Path**: `POST /api/data/sync/i0040`
  - **Description**: I-0040 API에서 1,000건을 실시간 수집하여 `functional_ingredients`에 저장

### 4) 공공데이터 간 매칭 연산 실행
- **Method / Path**: `POST /api/data/match`
- **Description**: 로컬 DB에 수집된 `product_raw_materials`의 원재료명과 `functional_ingredients`의 신청원료명을 정규화하여 포함 여부를 연산하고, 그 결과를 `ingredient_match_results` 테이블에 저장/업데이트 후 통계를 반환합니다.
- **Response**:
  ```json
  {
    "total": 1000,
    "confirmed": 771,
    "needsReview": 229,
    "confirmedRate": 77.1
  }
  ```
  > [!WARNING]
  > **통계 변동 가능성 안내**: 공공데이터 API 서버의 원본 데이터가 갱신되거나 동기화된 시점에 따라 `total`, `confirmed`, `needsReview`, `confirmedRate` 통계 수치는 달라질 수 있습니다.

### 5) 광고 문구 위험도 분석
- **Method / Path**: `POST /api/analyze/ad`
- **Request Body**:
  ```json
  {
    "adText": "관절염 통증을 완화하는 MSM 제품입니다.",
    "productRawMaterial": "MSM, 정제수, 기타원료",
    "primaryFunction": "관절 및 연골 건강에 도움을 줄 수 있음"
  }
  ```
- **Response**:
  ```json
  {
    "id": 1,
    "riskLevel": "주의",
    "riskTypes": ["질병 치료 암시", "인정 기능성 범위 초과 가능성"],
    "matchStatus": "공공데이터 기준 확인",
    "matchedIngredients": [
      {
        "name": "MSM",
        "functionContent": "관절 및 연골 건강에 도움을 줄 수 있음",
        "dailyIntake": "1.5~2.0 g/일",
        "caution": "신장질환이 있는 사람은 섭취 전 의사와 상담할 것...",
        "recognitionNo": "제2008-54호"
      }
    ],
    "detectedRiskKeywords": ["관절염", "통증", "완화"],
    "summary": "광고 문구에 질병 치료를 암시할 수 있는 표현(관절염, 통증, 완화)이 포함되어 있어 인정 기능성 범위를 초과한 표현으로 해석될 가능성이 있습니다.",
    "recommendedRevision": "관절 및 연골 건강에 도움을 줄 수 있는 건강기능식품",
    "disclaimer": "본 결과는 공공데이터 기반 사전 검토 의견이며, 법적 최종 판정이 아닙니다."
  }
  ```

---

## 6. 핵심 알고리즘 설명

### 공공데이터 매칭 로직 (Text Normalization)
두 테이블 또는 사용자 입력에서 원료명을 정확히 비교하기 위해 텍스트 정규화 과정을 거칩니다.
1. **대소문자 일치**: 영문자 기준 소문자로 변환합니다.
2. **공백 제거**: 모든 공백을 제거하여 형태소 오차를 방지합니다.
3. **특수문자 제거**: 괄호 `() [] {}`, 쉼표 `,`, 마침표 `.`, 슬래시 `/`, 하이픈 `-`, 콜론 `:`, 세미콜론 `;` 등을 모두 제거합니다.
4. **결측치 처리**: `"정보 없음"`, `"정보없음"`, `"null"` 등 데이터 누락을 뜻하는 플레이스홀더 단어들은 빈 문자열(`""`)로 통합 정규화하여 오매칭을 방지합니다.
5. **포함 비교**: 품목제조신고의 정규화된 원재료 리스트 문자열에 기능성 원료인정 현황 원료명이 부분 문자열(Substring)로 존재하는지 검사합니다.

### AI 광고 위험도 분석 및 Fallback 메커니즘
1. **1차 로컬 필터링 (위험 키워드 사전)**:
   - 질병 치료 암시, 질병 예방 암시, 효과 보장, 의약품 오인, 과도한 감량 등 5개 범주 사전에서 텍스트 기반 1차 탐지를 선제적으로 실행합니다.
2. **Gemini AI 호출 (2차 상세 분석)**:
   - 1차 매칭 성공 원료 정보(원인, 섭취 주의사항, 인정된 범위)와 1차 필터링된 위험 키워드를 Gemini 1.5 Flash 모델 프롬프트에 동봉해 최종 심의를 거칩니다.
   - 단정적인 어조("불법", "위험 확정", "안전 확정")를 배제하고, "부당광고 위험 신호", "인정 기능성 범위 초과 가능성" 처럼 조심스러운 어조로 기술하도록 유도합니다.
3. **AI 서비스 실패 시 Fallback 로직**:
   - API 키가 없거나 네트워크 순단으로 호출이 실패한 경우, 다음과 같은 **룰 기반 4단계 안전장치**를 구동하여 멈춤 없이 즉각 분석 결과를 내놓습니다.
     - **위험 키워드 검출 O + 공공데이터 매칭 실패 X** -> `riskLevel: "높음"`
     - **위험 키워드 검출 O + 공공데이터 매칭 성공 O** -> `riskLevel: "주의"`
     - **위험 키워드 검출 X + 공공데이터 매칭 실패 X** -> `riskLevel: "검토 필요"`
     - **위험 키워드 검출 X + 공공데이터 매칭 성공 O** -> `riskLevel: "낮음"`

---

## 7. 법적 한계 고지 (주의사항)
> [!CAUTION]
> 본 백엔드 서비스의 분석 및 분석 결과는 식약처 공공데이터에 근거한 사전 점검 의견일 뿐이며, 법적 강제력이나 최종 심의 판정을 대체할 수 없습니다. 실제 광고 송출 전에는 한국건강기능식품협회의 정식 광고 심의를 득하셔야 합니다.
