# 소이랩 뉴스레터 자동화 작업 메모

2026년 12월 15일 개정

## 공개 편집 기준

다시봄은 당사자와 가족, 시민, 실무자가 함께 읽는 공개 뉴스클리핑입니다. 등록된 언론사의 원제목, 기사 보도일, 언론사, 분류와 원문 링크만 제공합니다. 본문이나 자동 요약, 내부 제안과 검수 메모는 발송하지 않습니다. 기관 소식은 별도로 작성합니다.

## 운영 흐름

1. 오전 7시 50분에 `/api/collect-news`에서 Google News RSS로 최근 3일 보도를 검색합니다. 등록 언론사와 원문 도메인이 일치하는지 확인합니다. ‘수집일’ 필드에는 한국 시간 기준 보도일을 기록합니다.
2. 개인의 사생활을 드러내거나 낙인을 찍을 수 있는 제목, 민감한 내용은 ‘검수대기’로 분류합니다. 공개해도 적절하다고 판단한 경우에만 담당자가 노션에서 일반 카테고리로 변경한 뒤 ‘발송선택’을 체크합니다. 사건의 구체적 묘사 등 제외 항목은 선택해도 발송할 수 없습니다.
3. 오전 8시에 `/api/send-newsletter/cron`이 유효한 수동 선택분을 우선합니다. 없으면 최근 보도와 일상 회복·지원 현장의 보도에 가점을 주어 자동으로 고릅니다. 일반 보도는 발행 후 7일까지입니다. 8~14일 전 심층·기획 기사에는 ‘지난 기획’을 붙입니다. 오래된 행사 안내는 제외합니다.
4. 자동 선별은 현재 최대 5건이고 전체 상한은 7건입니다. 지역사회 일반 기사와 지난 기획은 각각 한 건까지입니다. 중복 보도를 묶고 적절한 기사가 없으면 건너뜁니다.
5. 구독자마다 개별 메일을 구성합니다. 구독 명단용 링크는 각자의 수신거부 토큰을 사용합니다. 고정 명단에는 회신을 통한 수신거부 방법을 안내합니다. 메일 발송 이후에 노션 발송 완료를 기록하고 아카이브와 텔레그램에 같은 기사 목록을 공개합니다.
6. 발송 없이 확인하려면 인증 후 `GET /api/send-newsletter?dryRun=1`을 사용합니다. `test=1`은 실제 메일을 보냅니다. 전용 주소가 없으면 중단하며 텔레그램도 분리된 테스트 채널이 있어야 합니다. 수집과 발송용 cron GET은 운영 동작입니다.

## Cron 설정

파일: `vercel.json`

Vercel Cron은 UTC 기준입니다.

- `/api/collect-news`: `50 22 * * *`
- `/api/send-newsletter/cron`: `0 23 * * *`

한국시간 기준으로는 다음과 같습니다.

- 뉴스 수집: 매일 오전 7시 50분
- 뉴스 발송: 매일 오전 8시

## 선별과 표시

- `src/config/keywords.ts`에 검색어와 민감 표현·주제 규칙이 있습니다. 기사 발행일과 노출 순서, 동일 사업 판단은 `src/lib/publicClipping.ts`에서 관리합니다.
- 공개 주제는 고립·은둔청년, 가족돌봄청년, 자립준비청년, 탈가정·가정 밖 청년, 쉬었음·구직단념, 경계선지능청년, 마음건강, 지역사회 대응입니다.
- 유튜브와 포털 재배포 링크는 수집 대상에서 제외합니다. 기존 노션 카테고리는 내부 정리용으로 유지합니다.

## 주요 파일

- `src/app/api/collect-news/route.ts`: Google News RSS와 YouTube Data API 수집, 요약 생성, Notion 후보 DB 저장
- `src/app/api/send-newsletter/route.ts`: 드라이런, 테스트 발송, 정식 발송, 자동선택, 발송완료 처리, 아카이브 생성
- `src/app/api/send-newsletter/cron/route.ts`: Vercel Cron용 GET 경로. Vercel Cron은 GET만 보내기 때문에 실제 발송용 POST 핸들러를 GET으로 재사용합니다.
- `src/app/api/newsletter/backfill/route.ts`: 과거 날짜를 새 공개 기준으로 다시 검색해 웹 아카이브만 생성합니다. 메일 발송과 후보 DB 저장은 하지 않습니다.
- `src/app/api/subscribe-newsletter/route.ts`: 구독 폼에서 Resend 연락처 등록
- `src/app/api/unsubscribe-newsletter/route.ts`: 개인별 수신거부 링크 처리
- `src/lib/emailTemplate.ts`: HTML/text 이메일 템플릿
- `src/lib/telegram.ts`: 텔레그램 메시지 생성·분할·Bot API 발송과 웹 채널 링크 생성
- `src/lib/newsletterMailer.ts`: SMTP/Resend 발송 수단 선택과 SMTP 연결 설정
- `src/lib/newsletterSuppression.ts`: 과거 bounce 뒤 정상 배달 이력이 있는 오래된 Resend suppression만 안전하게 복구
- `src/lib/resendContacts.ts`: Resend segment/audience 연락처 조회/생성/수신거부
- `src/lib/newsletterToken.ts`: 수신거부 링크 서명/검증
- `src/lib/notionSchema.ts`: Notion DB 속성명과 후보 카테고리 상수
- `src/app/newsletter/page.tsx`: 웹 뉴스레터 페이지, `매일 뉴스클리핑`과 `기관 소식` 섹션 구분
- `src/components/sections/NewsletterPreviewSection.tsx`: 메인 페이지 뉴스레터 미리보기
- `vercel.json`: Vercel Cron 스케줄

## 필요한 환경변수

Vercel Production 환경변수 기준입니다. 값은 Vercel 대시보드에서 관리하고, 문서나 커밋에 남기지 않습니다.

- `NEWSLETTER_MAIL_TRANSPORT`: 발송 수단. `smtp` 또는 `resend`. 기본값은 Resend이며, SMTP는 `smtp`를 명시한 경우에만 사용합니다.
- `NEWSLETTER_FROM`: 공통 발신자 주소. 없으면 `SMTP_FROM`, `MAIL_FROM`, `RESEND_FROM`, `SMTP_USER` 순서로 사용합니다.
- `SMTP_HOST`: 새 메일 서버의 SMTP 호스트
- `SMTP_PORT`: SMTP 포트. 없으면 `smtps.*` 호스트는 `465`, 나머지는 `587`을 사용합니다.
- `SMTP_SECURE`: SSL/TLS 직접 연결 여부. `true` 또는 `false`. 없으면 포트 `465`일 때 `true`입니다.
- `SMTP_USER`: SMTP 로그인 계정
- `SMTP_PASS`: SMTP 로그인 비밀번호 또는 앱 비밀번호
- `RESEND_API_KEY`: Resend API 키. Resend로 발송하거나 Resend segment/audience에서 수신자 목록을 읽을 때 필요합니다.
- `RESEND_FROM`: Resend 발송용 인증 도메인의 발신자 주소. 예: `소이랩 뉴스레터 <youth-news@soilabcoop.kr>`
- `RESEND_SEGMENT_ID`: 뉴스레터 구독자를 저장할 Resend segment ID. SMTP 발송으로 전환해도 이 값이 있으면 수신자 목록은 Resend에서 읽습니다.
- `RESEND_AUDIENCE_ID`: 기존 audience 호환용. `RESEND_SEGMENT_ID`가 있으면 segment를 우선 사용합니다.
- `NEWSLETTER_TO`: Resend segment/audience가 없을 때 쓰는 테스트/백업 수신자 목록
- `NEWSLETTER_TEST_TO`: 테스트 발송 전용 수신자. 비어 있으면 테스트 메일을 발송하지 않습니다.
- `NEWSLETTER_REPLY_TO`: 답장 받을 주소. 없으면 `NEWSLETTER_UNSUBSCRIBE_EMAIL`을 사용합니다.
- `NEWSLETTER_UNSUBSCRIBE_EMAIL`: 수신거부 요청을 받을 주소. 기본값은 `youth-news@soilabcoop.kr`입니다.
- `NEWSLETTER_UNSUBSCRIBE_SECRET`: 개인별 수신거부 링크 서명용 비밀값. 없으면 `CRON_SECRET`을 사용합니다.
- `NEWSLETTER_AUTO_SELECT_COUNT`: 발송선택된 기사가 없을 때 미발송 후보를 자동 선택할 최대 개수. 현재 운영 의도는 `5`입니다.
- `TELEGRAM_ENABLED`: `true`일 때 텔레그램 동시 발송을 활성화합니다. 설정하지 않거나 다른 값이면 건너뜁니다.
- `TELEGRAM_BOT_TOKEN`: BotFather에서 발급받은 봇 토큰. 저장소·문서·로그에 실제 값을 남기지 않습니다.
- `TELEGRAM_CHAT_ID`: 정식 발송 대상 채널의 `@username` 또는 숫자 chat ID. 봇을 채널 관리자로 추가해야 합니다. 공개 `@username`이면 `/newsletter`의 구독 버튼 링크로도 사용합니다.
- `TELEGRAM_TEST_CHAT_ID`: `test=1` 전용 테스트 채널 ID. 없으면 테스트 텔레그램 발송을 건너뛰며 `TELEGRAM_CHAT_ID`로 대체하지 않습니다.
- `TELEGRAM_CHANNEL_URL`: 선택 설정. 비공개 초대 링크 등 `TELEGRAM_CHAT_ID`로 공개 링크를 만들 수 없을 때 사용할 `https://t.me/...` 주소
- `CRON_SECRET`: cron/API 보호용 bearer token
- `ANTHROPIC_API_KEY`: 기사 요약 생성용
- `ONTONG_YOUTH_POLICY_API_KEY`: 온통청년 청년정책 API 인증키. `/newsletter`의 정책 카드에 사용합니다.
- `ONTONG_YOUTH_CONTENT_API_KEY`: 온통청년 청년콘텐츠 API 인증키. `/newsletter`의 최신 콘텐츠에 사용합니다.
- `ONTONG_YOUTH_CENTER_API_KEY`: 온통청년 청년센터 API 인증키. `/newsletter`의 대구 청년센터 목록에 사용합니다.
- `NEWS_ITEM_LIMIT_PER_QUERY`: Google News RSS 키워드별 기사 검토 개수. 기본값 `8`, 최대 `15`
- `NOTION_TOKEN`: Notion API 토큰
- `NOTION_CANDIDATES_DB`: 뉴스 후보 DB ID
- `NOTION_CANDIDATES_COLLECTION`: 뉴스 후보 data source ID
- `NOTION_NEWSLETTER_DB`: 뉴스레터 아카이브 DB ID
- `NOTION_NEWSLETTER_COLLECTION`: 뉴스레터 아카이브 data source ID
- `NEXT_PUBLIC_SITE_URL`: 수신거부 링크 생성에 사용할 사이트 URL. `https://www.soilab-youth.kr`로 설정합니다.

온통청년 인증키 3개는 서버에서만 읽습니다. 변수명에 `NEXT_PUBLIC_`을 붙이지 말고, 화면·로그·문서·커밋에 실제 값을 남기지 않습니다. API 호출 결과는 6시간 동안 재사용하며 한 API가 일시적으로 실패해도 나머지 두 영역은 계속 표시합니다.

## Notion 데이터 구조

후보 DB 속성은 `src/lib/notionSchema.ts`의 `CANDIDATE_PROPS`와 맞아야 합니다.

- `제목`: title
- `원문링크`: url
- `출처`: rich_text
- `수집일`: date
- `요약`: rich_text
- `카테고리`: select
- `발송선택`: checkbox
- `발송완료`: checkbox

후보함에서 사용하는 분류는 고립은둔, 청년지원, 가족돌봄, 자립준비, 탈가정, 기타, 검수대기입니다. 독자용 분류는 제목을 기준으로 다시 판단합니다.

뉴스레터 아카이브 DB 속성은 `NEWSLETTER_PROPS`와 맞아야 합니다.

- `제목`: title
- `발행호수`: number
- `발행일`: date
- `요약`: rich_text
- `PDF링크`: url
- `공개`: checkbox

웹 `/newsletter` 페이지는 제목이나 요약에 `뉴스클리핑`, `주요 카테고리:`, `주요 뉴스`가 들어간 항목을 `매일 뉴스클리핑`으로 분류하고, 나머지를 `기관 소식`으로 분류합니다. 더 안정적으로 나누려면 Notion 뉴스레터 DB에 `유형` select 속성을 추가하고 코드에서 그 값을 읽도록 바꾸는 것이 좋습니다.

## 테스트와 운영 명령

아래 명령은 PowerShell 예시입니다. 실제 토큰 값은 로컬 `.env.local` 또는 Vercel 환경변수에서 가져와야 합니다.

드라이런: 발송 준비 상태, 수신자 수, 자동선택 후보를 확인합니다.

```powershell
$headers = @{ Authorization = "Bearer $env:CRON_SECRET" }
Invoke-RestMethod -Uri "https://www.soilab-youth.kr/api/send-newsletter" -Headers $headers -Method Get
```

오늘 뉴스 수집만 실행합니다. 이 작업은 Notion 후보 DB에 새 기사를 실제로 저장합니다.

```powershell
$headers = @{ Authorization = "Bearer $env:CRON_SECRET" }
Invoke-RestMethod -Uri "https://www.soilab-youth.kr/api/collect-news" -Headers $headers -Method Get
```

과거 회차는 기존 발송물을 복구하지 않고 Google News를 날짜별로 다시 검색해 신규 생성합니다. 먼저 읽기 전용 드라이런을 확인합니다.

```powershell
$headers = @{ Authorization = "Bearer $env:CRON_SECRET" }
Invoke-RestMethod `
  -Uri "https://www.soilab-youth.kr/api/newsletter/backfill?from=2026-07-01&to=2026-07-28" `
  -Headers $headers `
  -Method Get
```

결과를 검토한 뒤 웹 아카이브만 생성합니다. 이 POST는 Resend·SMTP·구독자 목록을 사용하지 않으며, 기준 통과 기사가 없는 날짜에는 빈 회차를 만들지 않습니다.

```powershell
Invoke-RestMethod `
  -Uri "https://www.soilab-youth.kr/api/newsletter/backfill?from=2026-07-01&to=2026-07-28" `
  -Headers $headers `
  -Method Post
```

테스트 메일을 보냅니다. 텔레그램이 활성화되어 있으면 `TELEGRAM_TEST_CHAT_ID`에도 보냅니다. `test=1`은 발송완료/아카이브 처리를 하지 않으며 운영 텔레그램 채널에는 보내지 않습니다.

```powershell
$headers = @{ Authorization = "Bearer $env:CRON_SECRET" }
Invoke-RestMethod -Uri "https://www.soilab-youth.kr/api/send-newsletter?test=1" -Headers $headers -Method Post
```

응답의 `telegramSkipped`, `telegramSkipReason`, `telegramMessageIds`, `telegramError`로 텔레그램 결과를 확인합니다. 텔레그램 오류가 있어도 이미 성공한 이메일을 자동 재발송하지 않도록 전체 응답은 이메일 발송 성공으로 유지됩니다.

정식 발송입니다. 운영자가 명시적으로 요청했을 때만 실행합니다.

```powershell
$headers = @{ Authorization = "Bearer $env:CRON_SECRET" }
Invoke-RestMethod -Uri "https://www.soilab-youth.kr/api/send-newsletter" -Headers $headers -Method Post
```

Resend 발송 상태 확인 예시입니다.

```powershell
$headers = @{ Authorization = "Bearer $env:RESEND_API_KEY" }
Invoke-RestMethod -Uri "https://api.resend.com/emails/<EMAIL_ID>" -Headers $headers -Method Get
```

`last_event`가 `suppressed`이면 메일 요청은 생성됐지만 Resend가 실제 배달을 막은 상태입니다. 보통 과거 hard bounce 또는 spam complaint 이력 때문이며, 메일 서버를 고친 뒤에도 Resend suppression list에서 해당 수신자를 해제해야 Resend 발송이 다시 됩니다. 새 메일 서버를 직접 쓰려면 Vercel Production에 `NEWSLETTER_MAIL_TRANSPORT=smtp`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `NEWSLETTER_FROM`을 설정한 뒤 재배포합니다.

Resend 발송 전에는 현재 수신자 중 active suppression을 확인합니다. 사유가 `bounce`이고 suppression 생성 뒤 같은 주소로 `delivered`, `opened`, `clicked`된 기록이 있을 때만 오래된 suppression으로 판단해 자동 해제합니다. `complaint`, `manual` suppression이나 정상 배달 근거가 없는 bounce는 자동 해제하지 않습니다.

## 메일 디자인 메모

파일: `src/lib/emailTemplate.ts`

아웃룩에서 그라디언트와 투명 흰색 텍스트가 흐리게 보이는 문제가 있었습니다. 그래서 현재 템플릿은 다음 기준으로 조정되어 있습니다.

- 헤더는 `linear-gradient` 대신 단색 `#176b79` 사용
- 헤더 제목은 완전 흰색 `#ffffff` 사용
- 날짜 배지는 흰 배경 + 청록 글자 사용
- 푸터는 짙은 남색 배경 대신 밝은 `#eef7f9` 배경 사용
- 푸터 글자와 링크는 진한 회색/파란색으로 대비 확보

이메일 HTML은 웹 CSS보다 제한이 많습니다. 특히 Outlook 호환성을 위해 `rgba`, 복잡한 배경, 외부 CSS, 최신 레이아웃 속성은 피하는 편이 안전합니다.

## 최근 작업 기록

관련 커밋 흐름입니다.

- `6899699`: 다시봄레터 구독 및 자동 발송 흐름 개선
- `8c6e407`: 테스트 발송 수신자 선택 개선
- `668f834`: 뉴스레터 발송 드라이런 수신자 정보 추가
- `909a550`: 매일 뉴스레터 발송 일정 적용
- `0297444`: 뉴스레터 발송 후보를 고립은둔으로 제한
- `d70ff7d`: 뉴스레터 발행 라벨을 날짜 기준으로 변경
- `efa9258`: 뉴스클리핑과 기관 소식 구분
- `5c29610`: 아웃룩 메일 템플릿 대비 개선

## 2026년 7월 운영 이력

2026-07-28 기준으로 확인한 내용입니다.

- 운영 드라이런에서 `ready: true`
- 환경변수 누락 없음
- Resend 리스트 사용 중
- `soilabcoop.kr` MX/SPF는 Hiworks 메일 서버 기준으로 변경됨
- 2026-06-10 뉴스클리핑의 hard bounce로 2026-06-11 `goo@soilabcoop.kr` suppression이 처음 생성됨
- 2026-06-16 해제 후 2026-07-23까지 정상 배달됐으나, 2026-07-24부터 같은 오래된 suppression이 다시 적용됨
- 2026-07-28 suppression 해제 및 당일 뉴스클리핑 복구 발송 후 `delivered` 확인
- 과거 bounce 뒤 정상 배달 증거가 있는 오래된 suppression만 발송 직전에 자동 복구하도록 운영 배포 완료
- SMTP 환경변수를 설정하면 `/api/send-newsletter`가 Resend 대신 새 SMTP 서버로 직접 발송하도록 코드 반영
- 발신 주소는 `youth-news@soilabcoop.kr`
- 메일 푸터 주소는 `대구광역시 북구 대현로 3, 2층(대현동)`

## 다음에 손볼 만한 것

- Notion 뉴스레터 DB에 `유형` select 속성을 추가해 `뉴스클리핑`과 `기관 소식`을 명시적으로 분류하기
- 구독 폼에서 `뉴스클리핑`, `기관 소식` 수신 선택을 분리하기
- Resend segment를 유형별로 나누기
- 기사 자동선택 기준에 날짜 필터를 추가해 너무 오래된 미발송 후보가 섞이지 않게 하기
- Google News RSS 키워드 품질을 며칠간 모니터링한 뒤 키워드 목록 조정하기
- 발송 전에 운영자가 후보 기사 목록을 웹에서 승인할 수 있는 간단한 관리자 화면 만들기
