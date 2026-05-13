# 🛍 Atelier Shop — 배포 가이드

이 가이드를 따라가시면 인터넷에서 누구나 접속 가능한 진짜 쇼핑몰이 됩니다.
프로그래밍 전혀 몰라도 OK, 차근차근 따라오세요.

**총 소요시간:** 첫 배포까지 약 30분~1시간 + 토스 심사 대기시간(영업일 기준 며칠).

---

## 📋 필요한 계정 (모두 무료)

배포 시작 전 아래 3개 계정을 만들어두세요:

1. **GitHub** — 코드를 보관하는 곳: https://github.com/signup
2. **Vercel** — 코드를 인터넷에 띄워주는 곳: https://vercel.com/signup (GitHub으로 가입 추천)
3. **토스페이먼츠** — 결제 처리: https://tosspayments.com (사업자등록증·통신판매업신고증 필요)

---

## 🚀 STEP 1 · GitHub에 코드 올리기

### 1-1. 새 저장소(repository) 만들기

1. https://github.com/new 접속
2. **Repository name**: `atelier-shop` (원하는 이름 아무거나)
3. **Public** 선택 (Private도 가능하지만 Vercel 무료 플랜은 Public이 편함)
4. 다른 옵션은 그대로 두고 **Create repository** 클릭

### 1-2. 파일 업로드

방금 만든 저장소 페이지에서:

1. 화면 중앙의 **"uploading an existing file"** 링크 클릭
   - 안 보이면 **Add file → Upload files** 메뉴
2. 다운로드받은 `atelier-shop` 폴더를 통째로 드래그 (또는 폴더 안의 모든 파일을 선택해서 드래그)
3. 페이지 하단에서 **Commit changes** 클릭

⚠️ 주의: `.env.local` 파일은 절대 업로드하지 마세요. 시크릿 키가 노출됩니다. (`.gitignore`에 이미 막아두긴 했어요.)

---

## 🌐 STEP 2 · Vercel에 배포하기

### 2-1. GitHub 연결

1. https://vercel.com/new 접속
2. **Import Git Repository** 화면에서 방금 만든 `atelier-shop` 저장소 찾기
3. **Import** 클릭

### 2-2. 환경변수 설정 (중요!)

배포 화면에서 **Environment Variables** 섹션을 펼치세요. 아래 3개를 입력:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` | `test_gck_docs_OaPz8L5KdmQXkzRz3y47BMw6` (임시 테스트키, 나중에 본인 키로 교체) |
| `TOSS_SECRET_KEY` | `test_sk_docs_OaPz8L5KdmQXkzRz3y47BMw6` (임시 테스트키, 나중에 본인 키로 교체) |
| `ORDER_SIGNING_SECRET` | 아무 긴 랜덤 문자열 (예: `qwerty1234asdf5678zxcv9012poiu3456`) |

### 2-3. 배포

**Deploy** 버튼 클릭 → 2-3분 기다리면 완료.

배포 완료되면 `https://atelier-shop-xxxxx.vercel.app` 같은 URL이 생깁니다. **이 URL이 사장님 쇼핑몰 주소예요!** 친구한테 보내봐도 되고, 브라우저에 직접 쳐서 들어가도 됩니다.

---

## 💳 STEP 3 · 토스페이먼츠 가입 & 키 발급

### 3-1. 가입 & 가맹점 신청

1. https://tosspayments.com 접속 → **가맹점 신청**
2. 필요 서류 업로드:
   - 사업자등록증
   - 통신판매업 신고증
   - 대표자 신분증
   - 가맹점 통장 사본
3. 신청 완료 후 **테스트키는 즉시 발급** 받을 수 있어요. (운영키는 심사 후 발급)

### 3-2. 키 복사

대시보드 로그인 → **내 개발정보** → **결제위젯 연동 키** 메뉴

- **클라이언트 키** (`test_gck_...`) 복사
- **시크릿 키** (`test_sk_...`) 복사

### 3-3. Vercel에 키 등록

1. Vercel 대시보드 → 사장님 프로젝트 → **Settings** → **Environment Variables**
2. `NEXT_PUBLIC_TOSS_CLIENT_KEY` 값을 본인 클라이언트 키로 **Edit**
3. `TOSS_SECRET_KEY` 값을 본인 시크릿 키로 **Edit**
4. **Save**

### 3-4. 재배포

환경변수 바꾸면 자동 재배포가 안 되니까 수동으로:

- **Deployments** 탭 → 가장 최근 항목 우측 **⋯** → **Redeploy**

1-2분 뒤 새 키가 적용됩니다.

---

## 🧪 STEP 4 · 테스트 결제

사장님 사이트(`https://atelier-shop-xxxxx.vercel.app`)에 접속해서:

1. 상품 클릭 → 장바구니 담기 → 결제하기
2. 주문자 정보·주소 입력
3. 결제 수단 선택 (카드 추천)
4. **테스트 카드 정보** 입력 (실제 출금 안 됨):
   - 카드번호: 아무 16자리 (예: `4330123456789012`)
   - 유효기간: 미래 날짜 아무거나
   - CVC: 아무 3자리
   - 비밀번호: 아무 2자리

성공 화면이 뜨면 ✅ 끝!

토스페이먼츠 대시보드 → **결제 내역**에 가면 방금 한 테스트 결제가 보입니다.

---

## 🎯 STEP 5 · 실제 결제 받기 (운영 모드 전환)

테스트 키로 잘 작동하는 걸 확인했다면, 이제 진짜 카드로 결제받을 수 있게 전환:

1. 토스페이먼츠 대시보드에서 **심사 신청** (영업일 기준 며칠 걸림)
2. 심사 통과되면 **운영키** 발급 (`live_gck_...`, `live_sk_...`)
3. Vercel에서 환경변수의 `test_` 키를 `live_` 키로 교체
4. Redeploy
5. **이제 진짜 카드로 결제 받을 수 있어요** 💰

> ⚠️ 운영 전환 전 사이트 하단(footer)에 아래 정보 표기 필수:
> 상호명 · 대표자명 · 사업자등록번호 · 사업장주소 · 유선전화 · 통신판매업 신고번호 · 이용약관 · 개인정보처리방침

---

## 🌍 STEP 6 · 도메인 연결 (선택)

`atelier-shop-xxxxx.vercel.app` 대신 `myshop.com` 같은 본인 도메인을 쓰고 싶다면:

1. 도메인 구입: 가비아, 후이즈, Namecheap 등 (`.com` 도메인 연 만원 정도)
2. Vercel 대시보드 → 프로젝트 → **Settings** → **Domains** → 도메인 추가
3. 화면에 나오는 DNS 설정값을 도메인 구입처에 입력
4. 5분~몇 시간 뒤 연결 완료

---

## 🆘 자주 발생하는 문제

| 증상 | 원인/해결 |
|------|---------|
| 결제위젯이 안 보임 | `NEXT_PUBLIC_TOSS_CLIENT_KEY` 가 `NEXT_PUBLIC_` 으로 시작하는지 확인. 안 그럼 브라우저에서 못 읽음 |
| `UNAUTHORIZED_KEY` 에러 | `TOSS_SECRET_KEY` 가 잘못됨. 대시보드에서 다시 복사 |
| `결제 금액이 일치하지 않습니다` | 정상 동작. 누가 amount를 변조하려 했다는 뜻 |
| `주문ID가 유효하지 않거나 만료되었습니다` | 결제 페이지를 1시간 이상 켜둔 채로 결제 시도. 다시 시작 |
| 배포 후 페이지가 빈 화면 | Vercel Deployments에서 Build Logs 확인. 보통 환경변수 누락 |

---

## 🔧 다음 단계 (천천히 추가하면 좋은 것들)

이 가이드로 만든 사이트는 **MVP 수준**이에요. 실제 운영하다 보면 추가하면 좋은 것들:

1. **데이터베이스 연결** — 지금은 주문 이력이 토스 대시보드에만 있어요. Supabase 연결하면 사이트 안에서도 주문 관리 가능.
2. **관리자 페이지** — 상품 등록/수정/재고 관리
3. **상품 이미지 업로드** — 지금은 코드 안에 URL 하드코딩
4. **회원가입·로그인** — 비회원 주문도 가능하지만 회원 두면 구매이력 추적
5. **주문 알림 이메일** — Resend, SendGrid 등 연동
6. **재고 관리** — 품절 상품 처리
7. **할인 코드·쿠폰**
8. **배송 추적 연동** — 스마트택배, 우체국 API

원하실 때 말씀하시면 하나씩 추가해드릴게요.

---

## 📚 참고 링크

- 토스페이먼츠 문서: https://docs.tosspayments.com
- Vercel 공식 가이드: https://vercel.com/docs
- Next.js 한국 커뮤니티: https://nextjs-ko.org

막히는 부분 있으면 언제든 다시 와서 물어봐주세요. 👋
