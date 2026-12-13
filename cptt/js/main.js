document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  // Mobile nav toggle
  navToggle?.addEventListener('click', () => {
    navLinks?.classList.toggle('active');
  });

  // Close mobile nav on link click
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks?.classList.remove('active');
    });
  });

  // Scroll progress rule + navbar scroll state + section scroll-spy
  let progressBar = null;
  if (navbar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    navbar.appendChild(progressBar);
  }

  const navAnchorLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const spySections = navAnchorLinks
    .map(link => {
      const id = link.getAttribute('href').slice(1);
      const sec = id ? document.getElementById(id) : null;
      return sec ? { link, sec } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;
  function onScrollUpdate() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset;

    if (navbar) {
      navbar.classList.toggle('scrolled', y > 24);
    }

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (spySections.length) {
      const triggerY = y + 140;
      let current = null;
      for (const item of spySections) {
        if (item.sec.offsetTop <= triggerY) {
          current = item;
        }
      }
      spySections.forEach(item => {
        item.link.classList.toggle('active', item === current);
      });
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScrollUpdate);
    }
  }, { passive: true });
  onScrollUpdate();

  // Hero entrance
  window.addEventListener('load', () => {
    document.body.classList.add('is-loaded');
  });
  if (document.readyState === 'complete') {
    document.body.classList.add('is-loaded');
  }

  // Mechanical scroll reveals
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('.reveal, .reveal-slide, .reveal-clip, .fade-in')
    .forEach(el => revealObserver.observe(el));

  setTimeout(() => {
    document.querySelectorAll('.reveal, .reveal-slide, .reveal-clip, .fade-in')
      .forEach(el => el.classList.add('visible'));
  }, 1500);

  // Tabular counter animation
  const counters = document.querySelectorAll('.stat-number[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        if (!Number.isNaN(target)) animateCounter(el, target);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(el => counterObserver.observe(el));

  function animateCounter(el, target) {
    const duration = 700;
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString('tr-TR');

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString('tr-TR');
      }
    }

    requestAnimationFrame(update);
  }

  // Timeline + Projects scroll arrows (sub pages)
  document.querySelectorAll('.timeline-wrapper').forEach(wrapper => {
    const scroll = wrapper.querySelector('.timeline-scroll') || wrapper.querySelector('.projects-scroll');
    const leftBtn = wrapper.querySelector('.timeline-arrow--left');
    const rightBtn = wrapper.querySelector('.timeline-arrow--right');

    leftBtn?.addEventListener('click', () => {
      scroll?.scrollBy({ left: -260, behavior: 'smooth' });
    });

    rightBtn?.addEventListener('click', () => {
      scroll?.scrollBy({ left: 260, behavior: 'smooth' });
    });
  });

  // Project modal
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.getAttribute('data-modal');
      const overlay = document.getElementById(modalId);
      if (overlay) overlay.classList.add('active');
    });
  });

  document.querySelectorAll('.project-modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });

  document.querySelectorAll('.project-modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.project-modal-overlay')?.classList.remove('active');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.project-modal-overlay.active').forEach(o => o.classList.remove('active'));
      closeLightbox();
    }
  });
});

function openLightbox(el) {
  const img = el.querySelector('img');
  if (!img) return;
  document.getElementById('lightbox-img').src = img.src;
  document.getElementById('lightbox').classList.add('active');
}

function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('active');
}

function shareNews(title, evt) {
  if (evt) { evt.preventDefault(); evt.stopPropagation(); }
  const url = window.location.href;
  const shareData = { title: title, text: title + '\n' + url, url: url };

  if (navigator.share) {
    navigator.share(shareData).catch(function(){});
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(function(){
      alert('Bağlantı kopyalandı!');
    }).catch(function(){
      fallbackShare(url);
    });
    return;
  }

  fallbackShare(url);
}

function fallbackShare(url) {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android') || ua.includes('iphone') || ua.includes('ipad')) {
    if (confirm('Paylaşmak için WhatsApp açılsın mı?')) {
      window.open('https://wa.me/?text=' + encodeURIComponent(url), '_blank');
      return;
    }
  }
  const input = document.createElement('input');
  input.value = url;
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
  alert('Bağlantı kopyalandı!');
}
