// PDF 저장: 홈 + 프로젝트 상세를 한 번에 인쇄(PDF로 저장)
// 어느 페이지에서 눌러도 순서는 항상 "홈 → 프로젝트 상세"입니다.
(() => {
  const btn = document.getElementById('printPdfBtn');
  if (!btn) return;

  const isHome = Boolean(document.getElementById('home'));
  const otherUrl = isHome ? './project-mypass.html' : './index.html';

  let extraEl = null;
  let extraLink = null;

  const cleanup = () => {
    if (extraEl) {
      extraEl.remove();
      extraEl = null;
    }
    if (extraLink) {
      extraLink.remove();
      extraLink = null;
    }
    btn.disabled = false;
    btn.textContent = 'PDF 저장';
  };

  // 홈 페이지에서 상세 페이지를 붙일 때만 project.css가 필요함(인쇄용으로만 로드)
  const ensureProjectCss = () =>
    new Promise((resolve) => {
      if (!isHome) return resolve();
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = './project.css';
      link.media = 'print';
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
      extraLink = link;
    });

  const waitImages = (root) => {
    const imgs = Array.from(root.querySelectorAll('img'));
    return Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            }),
      ),
    );
  };

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = '준비 중...';

    try {
      const res = await fetch(otherUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error('fetch failed: ' + res.status);

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const otherMain = doc.querySelector('main');
      if (!otherMain) throw new Error('main not found');

      await ensureProjectCss();

      extraEl = document.createElement('div');
      extraEl.className = 'print-extra ' + (isHome ? 'print-after' : 'print-before');
      extraEl.innerHTML = otherMain.innerHTML;

      // 중복 id 제거, 스크롤 애니메이션 초기 상태 해제
      extraEl.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      extraEl.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));

      const currentMain = document.querySelector('main');
      if (isHome) {
        currentMain.insertAdjacentElement('afterend', extraEl);
      } else {
        currentMain.insertAdjacentElement('beforebegin', extraEl);
      }

      await waitImages(extraEl);
    } catch (err) {
      // file:// 로 열었거나 불러오기 실패 시 현재 페이지만 인쇄
      console.warn('통합 PDF 준비 실패, 현재 페이지만 인쇄합니다.', err);
    }

    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    // afterprint 미지원 브라우저 대비
    setTimeout(() => {
      if (extraEl || btn.disabled) cleanup();
    }, 60000);
  });
})();
