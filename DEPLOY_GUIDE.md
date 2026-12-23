# دليل نشر سلايدات DevOps / Git / GitHub / الاستضافة على 4 منصات

محتوى هذا المجلد:
- `index.html` — السلايدات كصفحة ويب عربية متجاوبة (24 شريحة، تنقّل بالأسهم، نسخ الأوامر، طباعة PDF)
- `styles.css`، `app.js` — التنسيق والتفاعل (بدون أي مكتبات خارجية)
- `github-pages-workflow.yml.example` — مثال Workflow اختياري للنشر التلقائي (يتطلب صلاحية `workflow` في GitHub Token)
- `netlify.toml` — إعداد Netlify
- `firebase.json` + `.firebaserc` — إعداد Firebase Hosting
- `.nojekyll` — تعطيل Jekyll على GitHub Pages

> ملاحظة: أوامر Git اللي كانت صوراً في السلايدات أُعيد كتابتها نصياً وعلّمتها بـ ✱ داخل الصفحة.

---

## 1) GitHub Pages (تم النشر من جهازك بحساب `r30204380-ux`)

```powershell
cd "C:\Users\home\Documents\Default Project\slides-hosting"
git init
git add .
git commit -m "Publish DevOps slides site"
gh repo create devops-slides --public --source=. --remote=origin --push
gh api -X POST /repos/r30204380-ux/devops-slides/pages -f "build_type=legacy" -f "source[branch]=main" -f "source[path]=/"
```
الرابط: `https://r30204380-ux.github.io/devops-slides/`

> ملاحظة: تم تفعيل النشر من الفرع `main` مباشرة لأن Token الحالي لا يملك صلاحية `workflow`؛ إن أردت النشر عبر Actions انسخ `github-pages-workflow.yml.example` إلى `.github/workflows/deploy.yml` بعد منح صلاحية `workflow`، ثم غيّر مصدر Pages إلى **GitHub Actions**.

أو يدوياً: ارفع المجلد إلى مستودع جديد ← **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**.

---

## 2) Netlify

**الطريقة الأسرع (Drop):**
1. افتح https://app.netlify.com/drop
2. اسحب مجلد `slides-hosting` وأفلته (أو ارفع الملفات الثلاثة `index.html`, `styles.css`, `app.js`).
3. سيظهر رابط مثل `https://random-name.netlify.app` (يمكن تغييره من **Site settings → Change site name**).

**عبر Git / CLI:**
```powershell
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=.
```
أو اربط مستودع GitHub من **Add new site → Import an existing project**؛ ملف `netlify.toml` يحدّد مجلد النشر تلقائياً.

---

## 3) InfinityFree

1. أنشئ حساباً في https://infinityfree.net/ وفعّله من البريد.
2. **Create Account** ← اختر subdomain مثل `devops-slides.infinityfreeapp.com`.
3. افتح **Control Panel → File Manager → htdocs**.
4. ارفع مباشرة إلى `htdocs` (وليس داخل مجلد فرعي):
   - `index.html`
   - `styles.css`
   - `app.js`
5. أو استخدم **FileZilla** ببيانات FTP من لوحة التحكم (Hostname / Username / Password، المنفذ 21).
6. افتح الرابط `https://devops-slides.infinityfreeapp.com` للتحقق.

> هذا الموقع ثابت (HTML/CSS/JS) فلا يحتاج MySQL. إن أردت تطبيق To-Do الخاص بالسلايد (PHP + MySQL) أقدر أضيفه كصفحة منفصلة.

---

## 4) Firebase Hosting

1. ثبّت Node.js LTS ثم `npm install -g firebase-tools` وتحقق: `firebase --version`.
2. أنشئ مشروعاً في https://console.firebase.google.com/ ← **Add project**.
3. (اختياري) فعّل **Firestore Database** بـ *Start in test mode* لتجربة نموذج «Add Product».
4. سجّل الدخول: `firebase login`.
5. عبّئ معرّف مشروعك في `.firebaserc` بدل `YOUR_PROJECT_ID`.
6. انشر:
```powershell
cd "C:\Users\home\Documents\Default Project\slides-hosting"
firebase deploy --only hosting
```
7. الرابط: `https://YOUR_PROJECT_ID.web.app`

> لرفع نموذج Firestore من السلايد، أنشئ `public/index.html` بالكود الموجود في الشريحة 22 بعد تعبئة `firebaseConfig` من **Project settings → Your apps → Web**.
