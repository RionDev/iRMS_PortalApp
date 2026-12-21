# iRMS Portal App

포털 앱. 로그인 후 각 앱으로 진입하는 허브 페이지.

## 책임

- 로그인/회원가입 (common에서 제공)
- 앱 목록 카드 표시 및 진입
- 사내 CA 인증서 파일 `public/ca/irms-ca.crt` — 빌드에 같이 들어가 운영 `/ca/irms-ca.crt` 로 **로그인 없이** 받는다. 받기 · 설치 안내 화면은 common `CertGuideModal`(프로필 메뉴 '인증서 설치' · 로그인 화면 링크). 인증서를 바꾸면 이 파일과 모달의 지문 · 기간을 같이 고친다
- 첫 화면(2026-12 개편, 정한 A): 머리 띠 "포털" + 설명 한 줄, 메뉴 띠 없음, 본문 폭 제한 없음(넓은 화면은 폭을 다 씀)
  - 위: "앱" 카드 — 가로형 앱 단추 5열(아이콘 · 이름 · 설명, 76px). 내 권한으로 쓸 수 있는 앱만. 앱 목록을 못 읽으면 빨간 띠 + 다시 시도(`appsStore.fetchApps`), 없으면 "쓸 수 있는 앱이 없습니다"
  - 아래: 공지사항 | 업데이트 두 칸 표 카드(`components/NoticeBoard`, 제목은 카드 머리). 줄 수는 화면 높이에 맞춘다(`useFixedPageSize` — 앱 카드 높이 `appsCardHeight` 를 뺌). 날짜 YYYY-MM-DD, 업데이트 앱은 회색 꼬리표. 못 읽으면 빨간 띠 + 다시 시도
  - 나에게 온 공지사항·업데이트 내용 전체(BE notice-service `GET /api/notice/me/board`, 로그인만). 글쓰기는 관리자 앱 "공지"
  - 사용 안내는 앱 목록을 받은 뒤에 띄운다(먼저 뜨면 앱 묶음 크기를 0 으로 잰다)

## 공통 규칙

- 계층 분리: pages / components / services / types
- common 모듈은 `@common/` alias로 import
- 인증 상태는 `useAuth` 훅으로만 접근

## 고유 규칙

- 독립 실행 시 Vite dev server 포트 3003 사용
- 새 앱 추가 시 `PortalPage.tsx`의 `apps` 배열에 항목 추가 (5열이라 11개째부터 세 줄 — 게시판 줄 수는 자동으로 줄어든다)

## 앱·기능 권한

- 포털은 앱 목록(`GET /api/app/me`)과 공지사항 게시판(로그인만 필요한 `/api/notice/me/*`)만 보여 주며 업무 API 를 직접 부르지 않는다. 업무 화면·버튼은 각 앱에 둔다
- 다른 앱처럼 업무 기능이 생기면 메뉴·버튼은 `useFeatures("/").can(<기능 키>)` 로 숨기고, 역할(`user.role === ...`)로 직접 분기하지 않는다
