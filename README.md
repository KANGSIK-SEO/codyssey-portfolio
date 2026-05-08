# 포트폴리오 — 순수 HTML/CSS/JS

외부 라이브러리 0개. React/jQuery/Bootstrap 사용 안 함.

## 구조

```
portfolio/
├── index.html
├── css/style.css
├── js/app.js
└── images/
```

## 핵심 구현

### 시맨틱 마크업
`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>` — 의미 있는 구조.

### 반응형 (모바일 퍼스트)
- 768px 미만: 햄버거 메뉴 (drop-down)
- Flexbox: 네비게이션
- Grid (`auto-fit, minmax`): 프로젝트 카드, 스킬

### 인터랙션 (이벤트 → 상태 → 렌더링)

| 이벤트 | 상태 변경 | 렌더링 변화 |
|---|---|---|
| 다크 모드 토글 클릭 | `state.theme` + localStorage | `[data-theme]` → 전체 색상 변수 |
| GitHub API 호출 | `state.projects.status` (idle/loading/success/error) | Projects 그리드 |
| 폼 input 변경 | 에러 메시지 클리어 | `.err` 텍스트 |
| 폼 제출 | 검증 결과 errors 객체 | 에러/성공 메시지 |
| 스크롤 60px+ | header에 .scrolled 클래스 | 배경 투명도 변경 |
| 스크롤 300px+ | scroll-top.hidden = false | 위로 가기 버튼 표시 |

### GitHub API 연동
- 엔드포인트: `https://api.github.com/users/{user}/repos`
- 4가지 상태 모두 UI: 로딩 / 성공 / 에러 (재시도 버튼) / 빈 데이터
- `try/catch` + `async/await` + `array.map()`로 카드 렌더링

### 다크 모드
- `:root` + `[data-theme="dark"]` CSS 변수 분리
- 초기값: localStorage → 없으면 `prefers-color-scheme` 감지

### 인터섹션 옵저버 (스크롤 애니메이션)
- threshold 0.2 (20% 노출)
- `.fade-in` → `.visible` 클래스 추가로 페이드 인

## 임계값 (모두 README에 명시 — 문제 요구사항)

- 햄버거 토글: 768px 미만
- 네비게이션 배경 변경: 60px 스크롤
- Scroll-Top 버튼: 300px 스크롤
- 인터섹션 옵저버 threshold: 0.2

## 실행

```bash
# VS Code Live Server 또는
python3 -m http.server 8000
# http://localhost:8000
```

## 배포 (GitHub Pages)

```bash
git init && git add . && git commit -m "init"
gh repo create portfolio --public --push
gh repo edit --enable-pages --pages-branch main --pages-path /
```

## GitHub API 레이트 리밋 주의

인증 없이 시간당 60회. 403 응답 시 에러 UI에서 "다시 시도" 버튼 노출.
