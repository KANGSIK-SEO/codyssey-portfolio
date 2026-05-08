// 순수 JS — 외부 라이브러리 없음.
// 이벤트 → 상태 변경 → DOM 업데이트 흐름을 명시적으로 표현.

// ======== STATE ========
const state = {
  theme: 'light',
  projects: { status: 'idle', data: [], error: null },  // idle | loading | success | error
  navOpen: false,
};

// ======== DOM 셀렉터 ========
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ======== 다크 모드 ========
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const btn = $('.theme-toggle');
  if (btn) btn.setAttribute('aria-pressed', String(theme === 'dark'));
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }
}

// ======== 햄버거 메뉴 ========
function toggleMenu() {
  state.navOpen = !state.navOpen;
  $('.menu').classList.toggle('open', state.navOpen);
  $('.hamburger').classList.toggle('active', state.navOpen);
  $('.hamburger').setAttribute('aria-expanded', String(state.navOpen));
}

// ======== 스크롤 효과 ========
function onScroll() {
  const y = window.scrollY;
  $('header').classList.toggle('scrolled', y > 60);  // 60px 기준
  $('#scroll-top').hidden = y < 300;                 // 300px 기준
}

// ======== 스크롤 애니메이션 (Intersection Observer) ========
function initScrollAnim() {
  const els = $$('.section');
  els.forEach((el) => el.classList.add('fade-in'));
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.2 }   // 20% 노출 시 트리거
  );
  els.forEach((el) => io.observe(el));
}

// ======== GitHub API ========
async function loadProjects(username) {
  // 상태 변경 → 렌더링 (loading)
  state.projects = { status: 'loading', data: [], error: null };
  renderProjects();

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=12&sort=updated`);
    if (!res.ok) {
      // 403 = rate limit, 404 = not found 등
      throw new Error(`HTTP ${res.status}`);
    }
    const repos = await res.json();
    state.projects = { status: 'success', data: repos, error: null };
  } catch (e) {
    state.projects = { status: 'error', data: [], error: e.message };
  }
  renderProjects();
}

function renderProjects() {
  const grid = $('#projects-grid');
  const status = $('#projects-status');
  const { status: s, data, error } = state.projects;

  if (s === 'loading') {
    status.textContent = '로딩 중...';
    grid.innerHTML = '';
  } else if (s === 'error') {
    status.textContent = '';
    grid.innerHTML = `
      <div class="project-card">
        <p>프로젝트를 불러올 수 없습니다 (${error}).</p>
        <button class="btn" id="retry-btn">다시 시도</button>
      </div>`;
    $('#retry-btn').addEventListener('click', () => loadProjects($('#github-user').value));
  } else if (s === 'success' && data.length === 0) {
    status.textContent = '';
    grid.innerHTML = `<p>표시할 프로젝트가 없습니다.</p>`;
  } else if (s === 'success') {
    status.textContent = `${data.length}개 프로젝트`;
    // 배열 메서드 활용: map으로 변환 + filter 가능
    grid.innerHTML = data.map(({ name, description, html_url, stargazers_count, language }) => `
      <div class="project-card">
        <h3><a href="${html_url}" target="_blank" rel="noopener">${name}</a></h3>
        <p>${description ? escapeHtml(description) : '<em style="color:var(--muted)">설명 없음</em>'}</p>
        <p class="meta">★ ${stargazers_count} · ${language || '-'}</p>
      </div>
    `).join('');
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ======== Contact 폼 검증 ========
function validateContact(form) {
  const errors = {};
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();
  if (!name) errors.name = '이름을 입력해주세요.';
  if (!email) errors.email = '이메일을 입력해주세요.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '이메일 형식이 올바르지 않습니다.';
  if (!message) errors.message = '메시지를 입력해주세요.';
  return errors;
}

function renderContactErrors(errors) {
  ['name', 'email', 'message'].forEach((k) => {
    const el = document.querySelector(`.err[data-for="${k}"]`);
    el.textContent = errors[k] || '';
  });
}

// ======== 초기화 ========
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initScrollAnim();

  // 다크 모드 토글
  $('.theme-toggle').addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  // 햄버거
  $('.hamburger').addEventListener('click', toggleMenu);
  $$('.menu a').forEach((a) => a.addEventListener('click', () => {
    if (state.navOpen) toggleMenu();
  }));

  // 스크롤
  window.addEventListener('scroll', onScroll);
  $('#scroll-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 프로젝트 로드
  $('#reload-projects').addEventListener('click', () => loadProjects($('#github-user').value));
  loadProjects($('#github-user').value);

  // Contact 폼
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateContact(e.target);
    renderContactErrors(errors);
    if (Object.keys(errors).length === 0) {
      $('#cf-success').hidden = false;
      e.target.reset();
      setTimeout(() => { $('#cf-success').hidden = true; }, 3000);
    }
  });

  // 입력 시 에러 초기화
  ['cf-name', 'cf-email', 'cf-msg'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      const key = el.name;
      document.querySelector(`.err[data-for="${key}"]`).textContent = '';
    });
  });
});
