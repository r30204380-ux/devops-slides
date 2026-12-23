(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const toc = document.getElementById('toc');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const counter = document.getElementById('slideCounter');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.getElementById('menuBtn');
  const printBtn = document.getElementById('printBtn');

  // Build table of contents
  slides.forEach((slide, i) => {
    const a = document.createElement('a');
    a.href = '#' + slide.id;
    a.textContent = (i + 1).toString().padStart(2, '0') + '. ' + (slide.dataset.title || slide.id);
    a.addEventListener('click', () => sidebar.classList.remove('open'));
    toc.appendChild(a);
  });
  const tocLinks = Array.from(toc.querySelectorAll('a'));

  // Add copy buttons to code blocks
  document.querySelectorAll('.code-wrap pre').forEach((pre) => {
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'نسخ';
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.textContent = 'تم ✓';
        setTimeout(() => (btn.textContent = 'نسخ'), 1400);
      } catch (_) {
        btn.textContent = 'انسخ يدوياً';
      }
    });
    pre.parentElement.appendChild(btn);
  });

  function currentIndex() {
    const offset = window.scrollY + 130;
    let idx = 0;
    slides.forEach((s, i) => {
      if (s.offsetTop <= offset) idx = i;
    });
    return idx;
  }

  function update() {
    const i = currentIndex();
    tocLinks.forEach((a, k) => a.classList.toggle('active', k === i));
    counter.textContent = (i + 1) + ' / ' + slides.length;
    progressText.textContent = (i + 1) + ' / ' + slides.length;
    progressBar.style.width = ((i + 1) / slides.length * 100) + '%';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;
  }

  function go(i) {
    const clamped = Math.max(0, Math.min(slides.length - 1, i));
    slides[clamped].scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + slides[clamped].id);
    update();
  }

  prevBtn.addEventListener('click', () => go(currentIndex() - 1));
  nextBtn.addEventListener('click', () => go(currentIndex() + 1));
  menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  printBtn.addEventListener('click', () => window.print());
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowLeft') go(currentIndex() + 1);
    if (e.key === 'ArrowRight') go(currentIndex() - 1);
  });

  const hash = location.hash.slice(1);
  if (hash) {
    const target = document.getElementById(hash);
    if (target) setTimeout(() => target.scrollIntoView(), 100);
  }
  update();
})();
