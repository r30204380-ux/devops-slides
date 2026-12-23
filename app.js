(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const LS = 'devops-academy-v2';

  // ---------- Theme ----------
  let dark = false;
  try { dark = localStorage.getItem(LS + '-theme') === 'dark'; } catch (_) {}
  const applyTheme = () => {
    document.documentElement.classList.toggle('dark', dark);
    $('#themeBtn').textContent = dark ? '☀️' : '🌙';
  };
  applyTheme();
  $('#themeBtn').addEventListener('click', () => {
    dark = !dark;
    try { localStorage.setItem(LS + '-theme', dark ? 'dark' : 'light'); } catch (_) {}
    applyTheme();
  });

  // ---------- Background Canvas ----------
  const canvas = $('#bgCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, dots = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function initCanvas() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
    const n = Math.min(70, Math.floor(W * H / 22000));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.8 + .7
    }));
  }
  initCanvas();
  addEventListener('resize', initCanvas);
  if (!reduced) {
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      const col = dark ? 'rgba(129,140,248,' : 'rgba(79,70,229,';
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = col + '.45)'; ctx.fill();
      }
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const a = dots[i], b = dots[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 130) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = col + ((1 - dist / 130) * .18) + ')';
            ctx.lineWidth = .7; ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    })();
  }

  // ---------- Sidebar Navigation ----------
  const sections = $$('main > [data-nav]');
  const nav = $('#sideNav');
  const trackNames = {
    intro: 'البداية', DevOps: 'Module 01 · DevOps', Git: 'Module 02 · Git',
    GitHub: 'Module 03 · GitHub', Hosting: 'Module 04 · الاستضافة', Quiz: 'مراجعة وتقييم'
  };
  let lastTrack = null;
  sections.forEach((sec, i) => {
    if (sec.dataset.track !== lastTrack) {
      lastTrack = sec.dataset.track;
      const g = document.createElement('div');
      g.className = 'nav-group';
      g.textContent = trackNames[lastTrack] || lastTrack;
      nav.appendChild(g);
    }
    const a = document.createElement('a');
    a.className = 'nav-link';
    a.href = '#' + sec.id;
    a.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><span>${sec.dataset.nav}</span>`;
    a.addEventListener('click', () => $('#sidebar').classList.remove('open'));
    nav.appendChild(a);
  });
  const navLinks = $$('.nav-link', nav);

  let visited = new Set();
  try { visited = new Set(JSON.parse(localStorage.getItem(LS + '-visited') || '[]')); } catch (_) {}

  function onScroll() {
    const y = scrollY + 140;
    let idx = 0;
    sections.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    navLinks.forEach((a, i) => {
      a.classList.toggle('active', i === idx);
      a.classList.toggle('visited', visited.has(sections[i].id));
    });
    visited.add(sections[idx].id);
    try { localStorage.setItem(LS + '-visited', JSON.stringify([...visited])); } catch (_) {}
    const pct = Math.round((idx + 1) / sections.length * 100);
    $('#progressLabel').textContent = pct + '% مكتمل';
    $('#miniBar').style.width = pct + '%';
    $('#scrollProgress').style.width = Math.min(100, scrollY / (document.body.scrollHeight - innerHeight) * 100) + '%';
    $('#fabCounter').textContent = (idx + 1) + ' / ' + sections.length;
    $('#fabPrev').disabled = idx === 0;
    $('#fabNext').disabled = idx === sections.length - 1;
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Search ----------
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');
  const index = sections.map((s, i) => ({
    id: s.id, title: s.dataset.nav, text: s.innerText.replace(/\s+/g, ' ').slice(0, 3000), i
  }));
  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { searchResults.hidden = true; return; }
    const hits = index.filter(e => (e.title + ' ' + e.text).toLowerCase().includes(q)).slice(0, 12);
    searchResults.innerHTML = hits.length
      ? hits.map(h => `<a href="#${h.id}"><b>${h.title}</b><small>${h.text.slice(0, 110)}…</small></a>`).join('')
      : '<a href="#">لا توجد نتائج 🕵️</a>';
    searchResults.hidden = false;
    $$('a', searchResults).forEach(a => a.addEventListener('click', () => { searchResults.hidden = true; searchInput.value = ''; }));
  }
  searchInput.addEventListener('input', () => doSearch(searchInput.value));
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInput.focus(); }
    if (e.key === 'Escape') { searchResults.hidden = true; $('#sidebar').classList.remove('open'); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-box')) searchResults.hidden = true;
  });

  // ---------- Copy buttons ----------
  $$('.copy-btn, .mini-copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-block') || btn.closest('.sim-command');
      const code = box ? $('pre', box) || $('#simCmd') : null;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.innerText);
        const old = btn.textContent;
        btn.textContent = 'تم ✓';
        setTimeout(() => btn.textContent = old, 1300);
      } catch (_) { btn.textContent = 'انسخ يدوياً'; }
    });
  });

  // ---------- Counter Animation ----------
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const target = +el.dataset.count;
      let cur = 0;
      const step = Math.max(1, Math.ceil(target / 22));
      const id = setInterval(() => {
        cur += step;
        if (cur >= target) { el.textContent = target; clearInterval(id); }
        else el.textContent = cur;
      }, 24);
      io.unobserve(el);
    });
  }, { threshold: .5 });
  $$('[data-count]').forEach(el => io.observe(el));

  // ---------- Tabs ----------
  $$('.tabs').forEach(group => {
    $$('.tab', group).forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.tab', group).forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const panelName = tab.dataset.tab;
        const container = group.parentElement;
        $$('.tab-panel', container).forEach(p => p.classList.toggle('active', p.dataset.panel === panelName));
      });
    });
  });

  // ---------- CI/CD Cycle ----------
  const cycleInfo = [
    ['Plan', 'تحديد المتطلبات وتخطيط الميزات والإصدارات مع إدارة وحدة الأعمال.'],
    ['Code', 'كتابة الكود داخل Git باستخدام فروع مستقلة ومراجعة التغييرات.'],
    ['Build', 'تجميع المشروع تلقائياً عند كل push (Continuous Integration).'],
    ['Test', 'تشغيل الاختبارات الآلية لاكتشاف الأخطاء مبكراً قبل النشر.'],
    ['Deploy', 'نشر النسخة إلى بيئة الاختبار ثم الإنتاج (Continuous Delivery).'],
    ['Monitor', 'مراقبة الأداء والسجلات والتنبيهات، ثم تغذية المرحلة التالية بالتحسينات.']
  ];
  $$('.cycle-node').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.cycle-node').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const [title, desc] = cycleInfo[+btn.dataset.step];
      $('#cycleDetail').innerHTML = `<h4>${btn.querySelector('span').textContent} ${title}</h4><p>${desc}</p>`;
    });
  });

  // ---------- Git Simulator ----------
  const simSteps = [
    {
      name: '1. git init', cmd: 'git init',
      out: ['Initialized empty Git repository in /project/.git/'],
      state: '.git/\nindex.html   [untracked]\nstyles.css   [untracked]',
      explain: 'ينشئ مستودع Git فارغاً مع مجلد .git المخفي لبدء تتبّع التغييرات.'
    },
    {
      name: '2. git status', cmd: 'git status',
      out: ['On branch main', 'Untracked files:', '  index.html', '  styles.css'],
      state: '.git/\nindex.html   [untracked]\nstyles.css   [untracked]\n→ no commits yet',
      explain: 'Untracked Files: ملفات حدثت عليها تغييرات لكن Git لا يهتم بها بعد.'
    },
    {
      name: '3. git add .', cmd: 'git add .',
      out: ['(all files staged for commit)'],
      state: '.git/\nindex.html   [staged ✓]\nstyles.css   [staged ✓]\n→ Staging Area',
      explain: 'يضيف كل الملفات إلى منطقة التجهيز (Staging Area) لتصبح جاهزة للـ commit.'
    },
    {
      name: '4. git commit', cmd: 'git commit -m "Add initial project files"',
      out: ['[main (root-commit) 0b7bf67] Add initial project files', ' 2 files changed, 240 insertions(+)'],
      state: '.git/\nindex.html   [committed]\nstyles.css   [committed]\n→ HEAD: 0b7bf67 (snapshot)',
      explain: 'Commit = التقاط لقطة (snapshot) كاملة للمشروع في هذه اللحظة مع رسالة توضيحية.'
    },
    {
      name: '5. git diff', cmd: 'git diff',
      out: ['diff --git a/index.html b/index.html', '-  <h1>Old Title</h1>', '+  <h1>New Title</h1>'],
      state: 'index.html   [modified]\nstyles.css   [committed]\n→ changes not staged',
      explain: 'يُظهر بالضبط أين حدثت التغييرات (الأسطر المضافة + والمحذوفة -).'
    },
    {
      name: '6. git branch', cmd: 'git branch feature-x\ngit switch feature-x',
      out: ['Switched to a new branch \'feature-x\''],
      state: 'main       → 0b7bf67\nfeature-x  → 0b7bf67  ← HEAD',
      explain: 'ينشئ فرعاً مستقلاً للعمل على ميزة جديدة دون التأثير على main.'
    },
    {
      name: '7. merge', cmd: 'git switch main\ngit merge feature-x',
      out: ['Updating 0b7bf67..3c91de2', 'Fast-forward', ' index.html | 4 ++--'],
      state: 'main       → 3c91de2 (M) ← HEAD\nfeature-x  → 3c91de2',
      explain: 'العودة إلى main ثم دمج تغييرات feature-x فيها.'
    },
    {
      name: '8. push', cmd: 'git push -u origin main',
      out: ['Enumerating objects: 12, done.', 'To https://github.com/USERNAME/REPO.git', '   * [new branch] main -> main'],
      state: 'Local main  ==  origin/main  ✓\n→ GitHub repo updated',
      explain: 'يرفع الـ commits إلى مستودع GitHub البعيد ليتشاركها الفريق أو تُنشر عبر Pages/Netlify.'
    }
  ];
  const simControls = $('#simControls');
  simSteps.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'sim-step' + (i === 0 ? ' active' : '');
    b.textContent = s.name;
    b.addEventListener('click', () => renderSim(i));
    simControls.appendChild(b);
  });
  function renderSim(i) {
    const s = simSteps[i];
    $$('.sim-step', simControls).forEach((b, k) => b.classList.toggle('active', k === i));
    $('#simCmd').textContent = s.cmd;
    $('#simState').textContent = s.state;
    $('#simExplain').innerHTML = `<b>ماذا يحدث؟</b><br>${s.explain}`;
    $('#simTerm').innerHTML = simSteps.slice(0, i + 1).map(x =>
      `<div><span class="mut">$</span> <span class="cmd">${x.cmd.replace(/</g, '&lt;')}</span></div>` +
      x.out.map(o => `<div class="out">${o.replace(/</g, '&lt;')}</div>`).join('')
    ).join('');
    $('#simTerm').scrollTop = $('#simTerm').scrollHeight;
  }
  renderSim(0);

  // ---------- Commands Table ----------
  const commands = [
    ['git config --global user.name "..."', 'تحديد اسم المستخدم', 'Setup ✱'],
    ['git config --global user.email "..."', 'تحديد البريد الإلكتروني', 'Setup ✱'],
    ['git config --global init.defaultBranch main', 'تحديد الفرع الرئيسي', 'Setup ✱'],
    ['git config --list', 'التحقق من إعدادات Git', 'Setup'],
    ['git help config', 'عرض مساعدة أوامر config', 'Help'],
    ['git help --web config', 'فتح موقع المساعدة الأوفلاين', 'Help'],
    ['clear', 'مسح الشاشة', 'Help'],
    ['git --version', 'التحقق من تثبيت Git', 'Install'],
    ['cd path/to/project', 'الانتقال إلى مجلد المشروع', 'Repo'],
    ['git init', 'إنشاء مستودع جديد (.git)', 'Repo'],
    ['git status', 'عرض حالة الملفات والفرع', 'Repo'],
    ['git add <file>', 'تتبع ملف وإضافته للـ Staging', 'Track'],
    ['git add .', 'تتبع وإضافة كل الملفات', 'Track'],
    ['.gitignore (*.txt)', 'تجاهل ملفات أو أنماط معينة', 'Track'],
    ['git commit -m "message"', 'حفظ لقطة مع رسالة وصفية', 'Commit'],
    ['git diff', 'عرض مكان التغييرات بالتفصيل', 'Changes'],
    ['git restore --staged <file>', 'إرجاع ملف من Staging', 'Staging'],
    ['git commit -am "message"', 'Commit مباشر بدون Staging', 'Staging'],
    ['git restore <file>', 'استرجاع ملف محذوف أو معدّل', 'Editing'],
    ['git checkout -- <file>', 'استرجاع ملف (الطريقة القديمة)', 'Editing'],
    ['git mv old new', 'إعادة تسمية ملف مع التتبع', 'Editing'],
    ['git log', 'عرض كل الـ commits وتفاصيلها', 'Log'],
    ['git log --oneline', 'سطر مختصر لكل commit', 'Log'],
    ['git branch <name>', 'إنشاء فرع جديد', 'Branch'],
    ['git branch', 'عرض عدد الفروع', 'Branch'],
    ['git switch <name>', 'الانتقال إلى فرع', 'Branch'],
    ['git checkout <name>', 'الانتقال إلى فرع (الطريقة القديمة)', 'Branch'],
    ['git merge <branch>', 'دمج فرع في الفرع الحالي', 'Merge'],
    ['git branch -d <branch>', 'حذف فرع مُدمج', 'Delete'],
    ['git remote add origin <url>', 'ربط المستودع المحلي بـ GitHub ✱', 'GitHub'],
    ['git branch -M main', 'تسمية الفرع الرئيسي main ✱', 'GitHub'],
    ['git push -u origin main', 'رفع أولي إلى GitHub ✱', 'GitHub'],
    ['git pull origin main', 'جلب تحديثات الفريق', 'GitHub'],
    ['node -v / npm -v', 'التحقق من Node.js وnpm', 'Firebase'],
    ['npm install -g firebase-tools', 'تثبيت Firebase CLI', 'Firebase'],
    ['firebase login', 'تسجيل الدخول لـ Firebase', 'Firebase'],
    ['firebase init', 'تهيئة Hosting (public / SPA)', 'Firebase'],
    ['firebase deploy', 'نشر الموقع على Firebase', 'Firebase'],
    ['netlify deploy --prod --dir=.', 'نشر الموقع على Netlify', 'Netlify']
  ];
  const cmdBody = $('#cmdTable tbody');
  cmdBody.innerHTML = commands.map(c =>
    `<tr><td><code>${c[0].replace(/</g, '&lt;')}</code></td><td>${c[1]}</td><td>${c[2]}</td></tr>`
  ).join('');
  $('#cmdFilter').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('tr', cmdBody).forEach(tr => tr.style.display = tr.innerText.toLowerCase().includes(q) ? '' : 'none');
  });

  // ---------- Host Filter ----------
  $$('#hostFilters .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      $$('#hostFilters .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.filter;
      $$('.host-card').forEach(card => {
        card.style.display = (f === 'all' || card.dataset.tags.includes(f)) ? '' : 'none';
      });
    });
  });

  // ---------- Quiz ----------
  const questions = [
    ['ما المقصود بـ DevOps؟', ['أداة لإدارة الملفات فقط', 'ممارسة تجمع التطوير والعمليات لتحسين الجودة وتسريع التسليم', 'لغة برمجة جديدة', 'نوع من قواعد البيانات'], 1, 'تعاون متعدد التخصصات بين dev وops والجودة والأمن والدعم.'],
    ['ما حلقة العمل الأساسية في DevOps؟', ['CI/CD', 'HTML/CSS', 'FTP فقط', 'SQL'], 0, 'Continuous Integration وContinuous Delivery حلقة التسليم المستمر.'],
    ['ما فائدة Containerization في Cloud DevOps؟', ['زيادة حجم الملفات', 'بيئات متطابقة للبناء والاختبار', 'تغيير اسم المشروع', 'إيقاف المراقبة'], 1, 'الحاويات تضمن تطابق بيئة التطوير والاختبار والإنتاج.'],
    ['ماذا يعني Git؟', ['Version Control Management', 'Google Cloud Tool', 'Graphic Interface', 'Gateway Server'], 0, 'نظام إدارة إصدارات مجاني ومفتوح المصدر.'],
    ['أي أمر ينشئ مستودع Git جديداً؟', ['git start', 'git init', 'git new', 'git create'], 1, 'git init ينشئ مجلد .git ويبدأ التتبع.'],
    ['ماذا تعني Untracked Files؟', ['ملفات محذوفة', 'ملفات لم يتتبعها Git بعد', 'ملفات مشفّرة', 'ملفات على GitHub فقط'], 1, 'لا يهتم Git بتغييراتها حتى تُضاف عبر git add.'],
    ['أي أمر يُظهر مكان التغييرات بالضبط؟', ['git log', 'git diff', 'git branch', 'git status'], 1, 'git diff يعرض الأسطر المضافة والمحذوفة.'],
    ['كيف تخطي خطوة Staging وتعمل commit مباشرة للملفات المتتبّعة؟', ['git commit -a', 'git commit -am "msg"', 'git push -f', 'git restore'], 1, 'الخيار -am يجمع التغييرات ويعمل commit مباشرة.'],
    ['هل يمكن حذف الفرع وأنت بداخله؟', ['نعم دائماً', 'لا، يجب الانتقال لفرع آخر أولاً', 'فقط على GitHub', 'بعد git merge مباشرة'], 1, 'انتقل إلى main مثلاً ثم نفّذ git branch -d <branch>.'],
    ['أين تُرفع ملفات موقع ثابت على InfinityFree؟', ['مجلد /images', 'مجلد htdocs مباشرة', 'جذر السيرفر فقط', 'مجلد .git'], 1, 'يجب وضع index.html وملفاته مباشرة داخل htdocs.']
  ];
  let qi = 0, score = 0, answered = false;
  function renderQuiz() {
    answered = false;
    const [q, opts] = questions[qi];
    $('#quizCounter').textContent = `السؤال ${qi + 1} / ${questions.length}`;
    $('#quizScore').textContent = `النتيجة: ${score}`;
    $('#quizBar').style.width = ((qi + 1) / questions.length * 100) + '%';
    $('#quizQuestion').textContent = q;
    $('#quizFeedback').hidden = true;
    $('#quizNext').hidden = true;
    $('#quizOptions').innerHTML = opts.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join('');
    $$('.quiz-opt').forEach(b => b.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const pick = +b.dataset.i;
      const correct = questions[qi][2];
      if (pick === correct) { score++; b.classList.add('correct'); }
      else { b.classList.add('wrong'); $$('.quiz-opt')[correct].classList.add('correct'); }
      $('#quizScore').textContent = `النتيجة: ${score}`;
      $('#quizFeedback').hidden = false;
      $('#quizFeedback').innerHTML = `<b>${pick === correct ? '✅ إجابة صحيحة!' : '❌ إجابة غير صحيحة'}</b> — ${questions[qi][3]}`;
      $('#quizNext').hidden = false;
      $('#quizNext').textContent = qi === questions.length - 1 ? 'عرض النتيجة النهائية 🏆' : 'السؤال التالي ←';
    }));
  }
  $('#quizNext').addEventListener('click', () => {
    if (qi === questions.length - 1) {
      $('#quizQuestion').innerHTML = `🏆 أنهيت الاختبار! نتيجتك <strong>${score} / ${questions.length}</strong>`;
      $('#quizOptions').innerHTML = '';
      $('#quizFeedback').hidden = true;
      $('#quizNext').hidden = true;
      return;
    }
    qi++; renderQuiz();
  });
  $('#quizReset').addEventListener('click', () => { qi = 0; score = 0; renderQuiz(); });
  $('#heroQuizBtn').addEventListener('click', () => $('#quiz').scrollIntoView({ behavior: 'smooth' }));
  renderQuiz();

  // ---------- Glossary ----------
  const glossary = [
    ['DevOps', 'دمج التطوير والعمليات لتحسين الجودة وسرعة التسليم.'],
    ['CI/CD', 'الدمج المستمر والتسليم المستمر: بناء واختبار ونشر آلي مستمر.'],
    ['VCM', 'Version Control Management — إدارة الإصدارات عبر الزمن.'],
    ['Repository', 'مستودع يحتوي ملفات المشروع وتاريخ كل تغييراته (.git).'],
    ['Untracked', 'ملف جديد لم يضفه Git بعد ولا يراقب تغييراته.'],
    ['Staging Area', 'منطقة تجهيز مؤقتة قبل إنشاء الـ commit.'],
    ['Commit', 'لقطة (snapshot) للمشروع في نقطة زمنية مع رسالة وصفية.'],
    ['Branch', 'خط تطوير مستقل يسمح بالعمل دون التأثير على main.'],
    ['Merge', 'دمج تغييرات فرع في فرع آخر.'],
    ['Remote / Origin', 'الاسم المرجعي للمستودع البعيد على GitHub.'],
    ['Push / Pull', 'رفع التغييرات للبعيد / جلب التغييرات منه.'],
    ['Firestore', 'قاعدة بيانات NoSQL من Firebase تخزّن البيانات في collections.'],
    ['htdocs', 'المجلد الجذري للملفات العامة في استضافة InfinityFree.'],
    ['Netlify Drop', 'سحب وإفلات مجلد الموقع للنشر الفوري دون إعدادات.'],
    ['GitHub Pages', 'استضافة ملفات HTML ثابتة مباشرة من مستودع GitHub.'],
    ['Containerization', 'حزم التطبيق وتبعياته في حاوية لبيئة متطابقة في كل مكان.']
  ];
  $('#glossaryGrid').innerHTML = glossary.map(([t, d]) =>
    `<div class="gloss-item"><b>${t}</b><p>${d}</p></div>`).join('');

  // ---------- Presentation mode & navigation ----------
  let presenting = false, presIdx = 0;
  const slides = $$('main > [data-nav]');
  function setPresentation(on) {
    presenting = on;
    document.body.classList.toggle('presentation', on);
    $('#slidesBtn').textContent = on ? '☰' : '▣';
    if (on) {
      presIdx = Math.max(0, slides.findIndex(s => s.classList.contains('active') || scrollY + 140 >= s.offsetTop));
      showSlide();
    } else {
      slides.forEach(s => s.classList.remove('present-active'));
    }
  }
  function showSlide() {
    slides.forEach((s, i) => s.classList.toggle('present-active', i === presIdx));
    slides[presIdx].scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#fabCounter').textContent = (presIdx + 1) + ' / ' + slides.length;
    $('#fabPrev').disabled = presIdx === 0;
    $('#fabNext').disabled = presIdx === slides.length - 1;
  }
  $('#slidesBtn').addEventListener('click', () => setPresentation(!presenting));
  $('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#printBtn').addEventListener('click', () => { if (presenting) setPresentation(false); setTimeout(() => print(), 120); });
  $('#footerPrint').addEventListener('click', () => print());
  $('#fabPrev').addEventListener('click', () => {
    if (presenting) { presIdx = Math.max(0, presIdx - 1); showSlide(); }
    else slides[Math.max(0, sections.findIndex(s => s.id === sections[[...sections].findIndex(x => x.classList.contains('active'))]?.id) - 1)]?.scrollIntoView({ behavior: 'smooth' });
  });
  $('#fabNext').addEventListener('click', () => {
    if (presenting) { presIdx = Math.min(slides.length - 1, presIdx + 1); showSlide(); }
    else {
      const cur = sections.findIndex(s => s.classList.contains('active'));
      sections[Math.min(sections.length - 1, cur + 1)]?.scrollIntoView({ behavior: 'smooth' });
    }
  });
  addEventListener('keydown', e => {
    if (!presenting || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowLeft') { presIdx = Math.min(slides.length - 1, presIdx + 1); showSlide(); }
    if (e.key === 'ArrowRight') { presIdx = Math.max(0, presIdx - 1); showSlide(); }
    if (e.key === 'Escape') setPresentation(false);
  });
})();
