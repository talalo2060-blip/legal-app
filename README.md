# ميزان — محلّل السوابق القضائية

تطبيق ويب يحلل السوابق القضائية المنشورة ويعطي نسبة التطابق مع الواقعة المدخلة.

---

## خطوات النشر على Vercel (مجاناً)

### 1. احصل على مفتاح Anthropic API
- اذهب إلى: https://console.anthropic.com
- أنشئ حساباً → API Keys → Create Key
- احتفظ بالمفتاح (يبدأ بـ sk-ant-...)

### 2. ارفع المشروع على GitHub
```bash
git init
git add .
git commit -m "first commit"
# أنشئ repo جديد على github.com ثم:
git remote add origin https://github.com/YOUR_USERNAME/legal-app.git
git push -u origin main
```

### 3. انشر على Vercel
- اذهب إلى: https://vercel.com
- سجّل دخول بحساب GitHub
- اضغط "New Project" → اختر الـ repo
- في إعدادات المشروع، أضف Environment Variable:
  - الاسم: `ANTHROPIC_API_KEY`
  - القيمة: مفتاحك (sk-ant-...)
- اضغط Deploy ✅

### 4. جاهز!
Vercel سيعطيك رابط مجاني مثل: `https://legal-app-xxx.vercel.app`

---

## التشغيل المحلي (للتطوير)

```bash
npm install
```

أنشئ ملف `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm run dev
```

---

## هيكل المشروع

```
/
├── api/
│   └── analyze.js      # Serverless function (مفتاح API آمن هنا)
├── src/
│   ├── App.jsx         # الواجهة الرئيسية
│   ├── App.css         # التصميم
│   ├── main.jsx        # نقطة الدخول
│   └── index.css       # أنماط عامة
├── index.html
├── vercel.json
└── package.json
```

---

## ملاحظات
- مفتاح API محمي في السيرفر، لا يظهر للمستخدم
- تكلفة كل تحليل ≈ 0.01-0.03 دولار
- الاستضافة مجانية على Vercel (حتى 100GB bandwidth/شهر)
