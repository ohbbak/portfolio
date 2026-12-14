// 네비게이션 활성 상태 + 마우스 반응 히어로 배경 + 스크롤 슬라이드 + PDF 저장
// 예전 상세 페이지 주소는 메인 화면의 해당 카테고리로 이동
if (/project-mypass\.html$/i.test(location.pathname)) {
  const hash = location.hash === '#troubleshooting' ? '#engineering' : location.hash || '#projects';
  location.replace('./index.html' + hash);
}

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

  // 2. 네비게이션 활성 상태 (하위 섹션도 해당 카테고리로 묶음)
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionNavMap = {
    home: 'home',
    projects: 'projects',
    role: 'projects',
    architecture: 'projects',
    data: 'projects',
    engineering: 'engineering',
    security: 'engineering',
    retro: 'engineering',
    'tech-stack': 'tech-stack',
    about: 'about',
    contact: 'contact',
  };
  const sections = Object.keys(sectionNavMap)
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const target = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', target === id);
    });
  };

  let pinnedNav = null;

  const syncActiveNav = () => {
    if (pinnedNav) {
      setActive(pinnedNav);
      return;
    }
    const marker = 120;
    let current = 'home';
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) {
        current = sectionNavMap[section.id] || current;
      }
    });
    const about = document.getElementById('about');
    const contact = document.getElementById('contact');
    const aboutOnScreen = about && about.getBoundingClientRect().top < window.innerHeight * 0.45;
    const contactOnScreen = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.75;
    if (location.hash === '#about' && aboutOnScreen) {
      current = 'about';
    } else if (location.hash === '#contact' && contactOnScreen) {
      current = 'contact';
    } else if (contactOnScreen && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      current = 'contact';
    }
    setActive(current);
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const target = (link.getAttribute('href') || '').replace('#', '');
      if (!target) return;
      pinnedNav = target;
      setActive(target);
      window.setTimeout(() => {
        pinnedNav = null;
        syncActiveNav();
      }, 900);
    });
  });

  window.addEventListener('scroll', syncActiveNav, { passive: true });
  window.addEventListener('resize', syncActiveNav);
  syncActiveNav();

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

  // 4. PDF 저장: 한 페이지에 전체 내용이 있으므로 현재 페이지를 인쇄
  const printBtn = document.getElementById('printPdfBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }
});
