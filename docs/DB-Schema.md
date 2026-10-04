# DB 스키마

담당: 김송은
선택: 설계

### 스키마 링크

<aside>

https://dbdiagram.io/d/%ED%8A%B8%EB%A0%8C%EB%93%9C-6a606173c3a90dd98d8c7575

</aside>

### 미확정 사항

1. 집계 주기 (TB_RANKING_SNAPSHOT.snapshot_at)
    - 트렌드/랭킹 스냅샷을 얼마나 자주 집계할지(1일 1회 / 1시간 단위 등) 미정. (급상승 뱃지 판정 기준(Iteration)과 직결)
    
    → 일단 1일 1회 / 성능 별로면 추후 변경
    
2. trend_score 저장 스케일
    - 0~1 정규화 값 / 100점 만점 / raw 원본값 중 미확정
    - 현재는 0~1 정규화 값(DECIMAL(6,4))으로 임시 설계
    
    → 0~1
    

### 테이블 목록

| 테이블명 | 논리명 | 설명 | IA 연관 화면(ID) |
| --- | --- | --- | --- |
| KEYWORD | 키워드 | 서비스가 수집·추적하는 키워드 마스터 | 1 메인 페이지, 2~4 랭킹, 5 상세 검색창, 6 키워드 상세 페이지 |
| TREND_INDEX_HISTORY | 트렌드 지수 이력 | 키워드별 트렌드 지수 시계열(그래프·예측용) 데이터 | 6 키워드 상세 페이지(트렌드 지수 그래프) |
| RANKING_SNAPSHOT | 랭킹 스냅샷 | 트렌드/Rising/Potential 랭킹 집계 결과 | 1 추천 검색어, 2 트렌드 랭킹, 3 Rising Trend, 4 Potential Trend |
| KEYWORD_RELATION | 키워드 연관어 | 키워드 간 연관도 관계 | 5 상세 검색창(연관어 검색), 6 키워드 연관어 그래프/Top1 |
| BADGE | 뱃지 마스터 | 뱃지 종류 및 부여 조건 정의 | 6 키워드 상세 페이지(배지) |
| KEYWORD_BADGE | 키워드-뱃지 매핑 | 키워드에 부여된 뱃지 이력 | 6 키워드 상세 페이지(배지) |

#### USERS

사용자 정보 저장 테이블

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 고유 ID |
| email | VARCHAR(255) |  |  | Y | NOT NULL | 이메일 |
| password | VARCHAR(255) |  |  | Y | NOT NULL | 비번 |
| nickname | VARCHAR(30) |  |  |  | NOT NULL | 닉네임 |
| is_onboarded | BOOLEAN |  |  |  | FALSE | 온보딩 완료 여부 |
| last_login_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP | 마지막 로그인 일시 |
| created_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP | 생성 일시 |
| modified_at | DATETIME |  |  |  | CURRENT_TIMESTAMP | 수정 일시 |

#### CATEGORY

카테고리 이름 저장 테이블 (카테고리 개수 및 종류는 정해야할 듯)

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 고유 ID |
| name | VARCHAR(255) |  |  | Y | NOT NULL | 카테고리 이름 |

#### KEYWORD_CATEGORY

키워드-카테고리 다대다 테이블

- 키워드 카테고리 하나의 키워드가 여러 카테고리에 속할 수 있다는 점 반영

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 고유 ID |
| category_id | VARCHAR(255) |  |  | Y | NOT NULL | 카테고리 이름 |
| keyword_id |  |  |  |  |  |  |

#### USER_CATEGORY

유저-카테고리 다대다 테이블

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 고유 ID |
| user_id | VARCHAR(255) |  |  | Y | NOT NULL | 카테고리 이름 |
| category_id |  |  |  |  |  |  |

#### ~~TB_~~KEYWORD

키워드의 정보를 저장하는 테이블

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 키워드 고유 ID |
| ~~keyword_~~name | VARCHAR(100) |  |  | Y |  | 키워드명 (UNIQUE) |
| first_collected_at | DATETIME |  |  | Y |  | 최초 수집 일시 |
| trend_last_ranked_out_at | DATETIME |  |  |  | NULL | trend ranking 순위권 이탈 일자(날짜만 기록) → 재진입 정보 표시할 때 사용 |
| potential_last_ranked_out_at | DATETIME |  |  |  | NULL | potential ranking 순위권 이탈 일자(날짜만 기록) → 재진입 정보 표시할 때 사용 |
| current_rank_entered_at | DATETIME |  |  |  | NULL | steady 계산용
***트랜드*** 랭킹 순위권에 들어온 일시를 기록, 랭킹에서 나가면 NULL |
| updated_at | DATETIME |  |  | Y |  | 최종 업데이트 일시 |
| created_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP | 레코드 생성 일시 |

#### ~~TB_~~TREND_INDEX_HISTORY

키워드의 트랜드 지수 히스토리를 저장 → 그래프 그릴 때 필요

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 이력 고유 ID |
| keyword_id | BIGINT |  | FK→~~TB_~~KEYWORD | Y |  | 키워드 ID (UNIQUE) |
| measured_at | DATETIME |  |  | Y |  | 트렌드 지수 측정(수집) 일시 (UNIQUE) |
| trend_score | DECIMAL(6,4) |  |  | Y |  | 트렌드 지수 (0~1 정규화 값, 화면 표시 시 100점 환산 가능) |
| change_rate | DECIMAL(6,2) |  |  | N | NULL | 직전 측정 대비 변화량(%) |
| created_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP | 레코드 생성 일시 |

#### ~~TB_~~RANKING_SNAPSHOT

트랜드 지수에 따른 키워드의 랭킹을 저장

→ 직전 snapshot에 있는지, 없는지 비교해서 재진입 여부 확인

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 랭킹 고유 ID
(UNIQUE) |
| ranking_type | VARCHAR(20) |  |  | Y |  | 랭킹 유형 코드 (TREND / ~~RISING~~ / POTENTIAL(잠재)) |
| keyword_id | BIGINT |  | FK→TB_KEYWORD | Y |  | 키워드 ID (UNIQUE) |
| rank_position | INT |  |  | Y |  | 랭킹 순위 (1~100) |
| trend_score | DECIMAL(6,4) |  |  | Y |  | 스냅샷 시점 트렌드 지수 |
| change_amount | DECIMAL(6,2) |  |  | N | NULL | 지수/순위 변화량 (Rising Trend 산정 기준, 급상승 뱃지 판정에도 사용) |
| snapshot_at | DATETIME |  |  | Y |  | 집계(iteration) 시점 ※주기 미정 - 팀 논의 필요 |
| created_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP | 레코드 생성 일시 
**→ snapshot_at이랑 created_at이랑 뭐가 다른 건지 모르겠음** |

**ranking_type 코드**

| 코드값 | 의미 | 화면 명세 |
| --- | --- | --- |
| TREND | 트렌드 랭킹 | 2 트렌드 랭킹 |
| RISING | Rising Trend | 3 Rising Trend |
| POTENTIAL | Potential Trend | 4 Potential Trend |
- 메인페이지 추천 검색어 (TOP10)는 ranking_type = ‘TREND’의 최신 snapshot_at TOP10 조회하여 구성

#### ~~TB_~~KEYWORD_RELATION

키워드간의 관계를 저장

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 연관어 관계 고유 ID (UNIQUE) |
| keyword_id | BIGINT |  | FK→TB_KEYWORD | Y |  | 기준 키워드 ID (UNIQUE) |
| related_keyword_id | BIGINT |  | FK→TB_KEYWORD | Y |  | 연관 키워드 ID (UNIQUE) |
| relevance_score | DECIMAL(6,4) |  |  | Y |  | 연관도 (0~1) |
| updated_at | DATETIME |  |  | Y |  | 연관도 갱신 일시 |

#### ~~TB_~~BADGE

뱃지 종류 및 부여 조건 정의 → **ENUM으로 해도 되지 않을까하는 생각을 해봄**

- 제안
    
    ```python
    badge_type ENUM(
        'TREND_NEW',
        'POTENTIAL_NEW',
        'TREND_REENTER',
        'POTENTIAL_REENTER',
        'RISING',
        'STEADY'
    ) NOT NULL
    ```
    

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | INT | PK |  | Y | AUTO_INCREMENT | 뱃지 고유 ID |
| ~~badge_~~name | VARCHAR(50) |  |  | Y |  | 뱃지 이름 |
| badge_desc | VARCHAR(255) |  |  | Y |  | 뱃지 정의(부여 조건) **→  코드로 하면 될 듯** |
| required_metadata | VARCHAR(50) |  |  | Y |  | 필요 feature 
(랭킹 진입/랭킹 순위/ 랭킹 진입 일시 메타데이터) **→ 코드로 하면 될 듯** |
- 한 키워드가 여러 뱃지를 동시에 가질 수 있음 (1:N)

**초기 데이터**

| badge_name | badge_desc | required_metadata |
| --- | --- | --- |
| ~~신규진입~~  | 트렌드 랭킹 TOP 100에 신규 진입 시 | 랭킹 진입 메타데이터 |
| 포텐셜 트렌드 랭킹 NEW | 포텐셜 트렌드 랭킹 TOP 100에 신규 진입 시 | 랭킹 진입 메타데이터 |
| 트렌드 랭킹 재진입 | 트렌드 랭킹 TOP 100에 재진입 시 | 랭킹 진입 메타데이터 |
| 포텐셜 트렌드 랭킹 재진입 | 포텐셜 트렌드 랭킹 TOP 100에 재진입 시 | 랭킹 진입 메타데이터 |
| 급상승 | 한 Iteration마다(임시) 트렌드 랭킹 변화량이 10 이상일 때 | 랭킹 순위 메타데이터 |
| Steady | 트렌드 랭킹 TOP 100에 일주일(임시) 이상 머무를 때 | 랭킹 진입 일시 메타데이터 |

#### ~~TB_~~KEYWORD_BADGE

**→ 뱃지가 키워드 종속이 아니라 ranking 종속이니까 RANKING_SNAPSHOT_BADGE로 바꾸는 게 좋을 것 같습니다**

- **ranking_type**
- **rank_position**
- **awarded_at**

**→ 다 ranking snapshot에 종속되는 정보들인데 따로 둘 필요가 없을 것 같음**

- 제안
    
    
    | 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
    | --- | --- | --- | --- | --- | --- | --- |
    | id | BIGINT | PK |  | Y | AUTO_INCREMENT | 매핑 고유 ID |
    | ranking_snapshot_id | BIGINT |  | FK → RANKING_SNAPSHOT | Y |  | ranking snapshot id |
    | badge_type | ENUM |  |  | Y | BADGE(
    'TREND_NEW',    'POTENTIAL_NEW',
    'TREND_REENTER', 'POTENTIAL_REENTER',
    'RISING',
    'STEADY') | badge_enum 값 |
    | created_at | DATETIME |  |  | Y | CURRENT_TIMESTAMP |  |
    | awarded_at | DATETIME |  |  |  | CURRENT_TIMESTAMP | STEADY일 때만 사용(애매 |

| 컬럼명 | 데이터타입 | PK | FK | NOT NULL | 기본값 | 설명 |
| --- | --- | --- | --- | --- | --- | --- |
| id | BIGINT | PK |  | Y | AUTO_INCREMENT | 매핑 고유 ID |
| keyword_id | BIGINT |  | FK→TB_KEYWORD | Y |  | 키워드 ID |
| badge_id | INT |  | FK→TB_BADGE | Y |  | 뱃지 ID |
| ranking_type | VARCHAR(20) |  |  | N | NULL | 관련 랭킹 유형 (TREND/POTENTIAL 등) |
| rank_position | INT |  |  | N | NULL | 급상승 뱃지 판정 시점의 순위 |
| entry_date | DATETIME |  |  | N | NULL | 랭킹 신규/재진입 또는 Steady 시작 일시 |
| awarded_at | DATETIME |  |  | Y |  | 뱃지 부여 일시 |
| is_active | TINYINT(1) |  |  | Y | 1 | 뱃지 활성 여부 (Steady 유지 등 지속형 뱃지에 사용) |

### FK 관계 정의

| FK 테이블 | FK 컬럼 | 참조 테이블 | 참조 컬럼 | 관계 | 설명 |
| --- | --- | --- | --- | --- | --- |
| TB_TREND_INDEX_HISTORY | keyword_id | TB_KEYWORD | keyword_id | N:1 | 키워드별 트렌드 지수 이력 |
| TB_RANKING_SNAPSHOT | keyword_id | TB_KEYWORD | keyword_id | N:1 | 키워드별 랭킹 스냅샷 |
| TB_KEYWORD_RELATION | keyword_id | TB_KEYWORD | keyword_id | N:1 | 기준 키워드 |
| TB_KEYWORD_RELATION | related_keyword_id | TB_KEYWORD | keyword_id | N:1 | 연관 키워드 (Self-Reference) |
| TB_KEYWORD_BADGE | keyword_id | TB_KEYWORD | keyword_id | N:1 | 뱃지 부여 대상 키워드 |
| TB_KEYWORD_BADGE | badge_id | TB_BADGE | badge_id | N:1 | 부여된 뱃지 종류 |