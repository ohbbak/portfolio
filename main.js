// 네비게이션 활성 상태 + 마우스 반응 히어로 배경 + 스크롤 슬라이드 + PDF 저장
document.addEventListener('DOMContentLoaded', () => {
  // 1. 첫 화면 마우스 포인터 추적 (부드러운 보간으로 배경 그리드 + 빛 이동)
  const hero = document.getElementById('home');
  if (hero) {
    let targetX = 68;
    let targetY = 38;
    let currentX = 68;
    let currentY = 38;

    const updateTarget = (clientX, clientY) => {
      const rect = hero.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      targetY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    };

    hero.addEventListener('pointermove', (e) => {
      updateTarget(e.clientX, e.clientY);
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 68;
      targetY = 38;
    });

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const offsetX = ((currentX - 50) / 50) * -14;
      const offsetY = ((currentY - 50) / 50) * -14;

      hero.style.setProperty('--mx', `${currentX.toFixed(2)}%`);
      hero.style.setProperty('--my', `${currentY.toFixed(2)}%`);
      hero.style.setProperty('--px', `${offsetX.toFixed(2)}px`);
      hero.style.setProperty('--py', `${offsetY.toFixed(2)}px`);

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  // 2. 네비게이션 활성 상태
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return null;
      return document.getElementById(href.slice(1));
    })
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const target = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', target === id);
    });
  };

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActive(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] },
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // 3. 아래 섹션 스크롤 시 부드럽게 슬라이드 업
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  // 4. PDF 저장
  const printBtn = document.getElementById('printPdfBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }
});
