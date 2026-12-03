# خطة نقل المنتجات بين البراندات — Lithioo Perfumes

تاريخ الخطة: 2026-12-03
الهدف: كل منتج يظهر في صفحة البراند الصحيح فقط، بدون تكرار وبدون منتجات براندات أخرى، مع تطابق ملفات الصور مع ملكية البراند.

---

## 0) الحالة الحالية (ما تم فعلاً)

- تم بناء منطق ملكية البراند في `src/utils/brandPageProducts.js`:
  - الأولوية لمجلد الصورة: `image/Perfume brands/<BrandFolder>`
  - ثم `products.brand_id` / اسم البراند
- تم بناء منطق الدمج/إزالة التكرار في `src/utils/productMatching.js`.
- تم تنفيذ 4 عمليات فقط على قاعدة البيانات:
  - `Boisee - Classic Collection` → `al-majed-oud`
  - `Noir - Classic Collection` → `al-majed-oud`
  - `Miracle Eau De Parfum` → `jean-antoine`
  - `Aventus Black Elixir (200ml)` → حذف من `assaf` (brand_id = null)
- **لم تُنقل ملفات الصور بعد** لهذه المنتجات، لذلك قد تظل تظهر في الصفحة القديمة أو تختفي.
- سكربت `scripts/migrate-products.mjs` أصبح جاهزاً ويشمل **كل** عمليات النقل + نقل الصور + تحديث المسارات.
- آخر تشغيل للسكربت فشل بسبب خطأ قديم في بناء الجملة (تم إصلاحه في النسخة الحالية)، لذا لزم إعادة التشغيل.

> ⚠️ قاعدة حاسمة: تعديل `brand_id` وحده **لا يكفي**. مجلد الصورة يغلب `brand_id`، لذلك يجب نقل الصور وتحديث `image_url` و`image_hover_url` و`detail_images`.

---

## 1) نطاق العمليات (Scope)

| # | المنتج | من | إلى | نوع العملية |
|---|--------|----|-----|-------------|
| 1 | Boisee - Classic Collection | assaf | al-majed-oud | نقل + نقل صورة |
| 2 | Noir - Classic Collection | assaf | al-majed-oud | نقل + نقل صورة |
| 3 | Miracle Eau De Parfum | assaf | jean-antoine | نقل + نقل صورة |
| 4 | Aventus Black Elixir (200ml) | assaf | — | حذف من عساف فقط |
| 5 | Satin Body Oud | ibraq | al-qurashi | نقل + نقل صورة |
| 6 | Tobacco Body Oud | ibraq | al-qurashi | تأكيد + إزالة نسخة عراق |
| 7 | Body Oud Cardamom | ibraq | al-qurashi | غير موجود في DB → تقرير NOT_FOUND |
| 8 | Cedar of Lebanon | ibraq | al-qurashi | تأكيد + إزالة نسخة عراق |
| 9 | Black Star | ibraq | al-qurashi | تأكيد + إزالة نسخة عراق |
| 10 | Al Khitam Musk (`al-khitam-musk`) | ibraq | al-qurashi | تأكيد + نقل صورة إن وجدت |
| 11 | Hair Length Oil | (بدون براند / Jadayel) | al-qurashi | إضافة + نقل صورة |
| 12 | Ranet Khalkhal | al-qurashi | al-qurashi | تأكيد فقط (بدون دمج مع Ranat) |
| 13 | Prestige Ruby | al-majed-oud (صورة Prestige) | al-majed-oud | إصلاح مسار الصورة |
| 14 | SEKOON | al-majed-oud (صورة Lady Sukoon) | al-majed-oud | إصلاح مسار الصورة |
| 15 | Box Prestige Ruby and Prestige Pearl | null (صورة Prestige) | al-majed-oud | إضافة + نقل صورة |
| 16 | Serious | al-majed-oud (صورة Prestige) | al-majed-oud | إصلاح مسار الصورة |

بنود تحتاج انتباهاً خاصاً:
- `Ranet Khalkhal` و`Ranat Khalkhal` منتجان مختلفان — ممنوع دمجهما.
- `Body Oud Cardamom` غير موجود في Supabase (0 نتائج) — سيُسجَّل NOT_FOUND ولا يوقف التنفيذ.
- `Hair Length Oil` منتج شعر أصله في مجلد `Jadayel`، لكنه سيُنقل إلى `Abdul Samad Al Qurashi` تنفيذاً للطلب.

---

## 2) المراحل التنفيذية

### المرحلة A — تحقق مسبق وأخذ نسخة احتياطية
1. التأكد من وجود متغيرات `.env` (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` أو `SUPABASE_SECRET_KEY`).
2. تصدير لقطة من صفوف `products` المتأثرة قبل التعديل (id, slug, name_en, brand_id, image_url, image_hover_url, detail_images) إلى `reports/`.
3. تصدير قائمة ملفات المجلدات المصدر: `Assaf`, `Ibraq`, `Prestige`, `Lady Sukoon`, `Jadayel`, `Al Khitam`.
4. التأكد من خريطة `slug → UUID` في جدول `brands` (20 براند نشط).

**معيار الخروج:** نسخة احتياطية موجودة وخريطة البراندات صحيحة.

### المرحلة B — تحديث ملكية المنتجات في Supabase
لكل بند في جدول القسم 1:
- البحث عن المنتج بالاسم بعد التطبيع (تجاهل الأحجام والأسعار و`ml` و`EGP`).
- البحث في **كل** البراندات وليس البراند المصدر فقط.
- إن كان موجوداً في الهدف مسبقاً → لا نُنشئ نسخة جديدة (إزالة/تعطيل نسخة المصدر إن وُجدت).
- تعيين `brand_id` إلى UUID البراند الهدف (أو `null` في حالة الحذف).
- تسجيل الحالة: `FOUND` / `NOT_FOUND` / `ALREADY_CORRECT` / `MOVED` / `REMOVED`.

**معيار الخروج:** لا يوجد صف نشط تابع لبراند مصدر في قائمة النقل.

### المرحلة C — نقل الصور وتصحيح المسارات
1. نقل ملفات الصور من المجلد المصدر إلى:
   - `image/Perfume brands/Al Majed Oud`
   - `image/Perfume brands/Jean Antoine`
   - `image/Perfume brands/Abdul Samad Al Qurashi`
2. تكرار النقل على الجذرين: `image/...` و`public/image/...` (لتطابق بيئة التطوير والبناء).
3. تحديث `image_url` و`image_hover_url` و`detail_images` لتشير إلى المسار الجديد.
4. حذف ملفات `Aventus Black Elixir` من مجلد `Assaf` وإبقاء المنتج بصورته الافتراضية.
5. عدم حذف أي ملف يخص منتجاً آخر أو غير موجود في قائمة النقل.

**معيار الخروج:** لا يوجد مسار صورة لمنتج مُنقل يشير إلى مجلد البراند القديم.

### المرحلة D — إزالة التكرار ومنع البراندات الأجنبية
هذه المرحلة مبنية بالفعل في الكود، ويتم التأكد منها بعد النقل:
- `buildBrandProducts` يبني قائمة كل براند من:
  1. منتجات الكتالوج التابعة للبراند (حسب الصورة ثم brand_id).
  2. صور مجلد البراند (مع استبعاد ذكر أي براند آخر).
  3. دمج البدائل المكررة بدون المساس بالإصدارات المختلفة (`100ml` ≠ `200ml`).
- تجاهل صورة placeholder `/image/products/product.png` كهوية منتج.
- `normalizeProductKey` + `isSameProductName` + `sharesImage` هي أدوات الكشف عن التكرار.

**معيار الخروج:** لا بطاقة مكررة، ولا منتج تابع لبراند آخر داخل الصفحة.

### المرحلة E — التحقق الآلي والبناء
1. `node scripts/migrate-products.mjs` → يجب أن ينتهي بجدول ملخص بدون أخطاء.
2. `node scripts/simulate-brand-pages.mjs` → حفظ الناتج في `reports/brand-pages-sim.txt`.
3. `npm run build` → يجب أن ينجح.
4. فحص صفحات البراندات المتأثرة في المتصفح بعد انتظار تحميل بيانات Supabase:
   - `/brand/assaf`
   - `/brand/al-majed-oud`
   - `/brand/jean-antoine`
   - `/brand/ibraq`
   - `/brand/al-qurashi`

### المرحلة F — قرار التنظيف النهائي
- بعد نجاح التحقق: حذف ملفات الصور المكررة/المُودعة خطأً نهائياً (اختياري، يحتاج موافقة).
- ملفات المرشحة للحذف: النسخ المتبقية في `Prestige`, `Lady Sukoon`, `Jadayel`, وأي نسخ مكررة داخل مجلدات البراندات.
- قبل الحذف: إعادة تشغيل سكربت المقارنة (`reports/image-hash-duplicates.json`) والتأكد أن لا ملف مستخدم في DB.

---

## 3) معايير القبول (Acceptance Criteria)

- `/brand/assaf`:
  - لا `Boisee`، لا `Noir`، لا `Miracle Eau De Parfum`، لا `Aventus Black Elixir (200ml)`.
- `/brand/al-majed-oud`:
  - `Boisee` و`Noir` مرة واحدة لكل منهما.
  - `Prestige Ruby`، `SEKOON`، `Box Prestige Ruby and Prestige Pearl`، `Serious` مرة واحدة لكل منها.
  - لا تكرار ولا براندات أجنبية.
- `/brand/jean-antoine`:
  - `Miracle Eau De Parfum` مرة واحدة.
- `/brand/ibraq`:
  - لا وجود لـ `Satin Body Oud` / `Tobacco Body Oud` / `Body Oud Cardamom` / `Cedar of Lebanon` / `Black Star` / `Al Khitam Musk`.
- `/brand/al-qurashi`:
  - الستة السابقون + `Hair Length Oil` + `Ranet Khalkhal` مرة واحدة لكل منهم.
  - لا `Ranat Khalkhal` مدمج خطأً.
- عام:
  - لا مسار صورة يشير إلى مجلد براند سابق.
  - `npm run build` ناجح.

---

## 4) المخاطر والتراجع (Rollback)

| الخطر | العلاج |
|-------|--------|
| منتج غير موجود في DB | تسجيل NOT_FOUND والمتابعة، لا إيقاف |
| نقل صورة تخص منتجاً آخر | النقل يتم بالاسم المرتبط بالصف فقط + نسخة احتياطية قبل التنفيذ |
| اختفاء منتج من الصفحة بعد نقل brand_id | لأن الصورة ما زالت في المجلد القديم → المرحلة C إلزامية |
| دمج منتجين مختلفين (Ranet/Ranat) | استثناء صريح في `findMatchingProducts` |
| فشل البناء | الرجوع لآخر commit + إعادة المسارات من النسخة الاحتياطية |

---

## 5) الملفات المعنية

- `scripts/migrate-products.mjs` — سكربت النقل (DB + صور + مسارات).
- `src/utils/brandPageProducts.js` — بناء صفحة البراند والملكية.
- `src/utils/productMatching.js` — التطبيع وكشف التكرار.
- `src/data/brandFolders.js` — خريطة البراند ↔ مجلد الصور.
- `src/data/brands.js` — الأسماء البديلة وكشف البراندات الأجنبية.
- `src/data/productArabic.js` — أسماء العرض العربية.
- `scripts/simulate-brand-pages.mjs` — التحقق الجاف.
- `reports/` — النسخ الاحتياطية والتقارير.

---

## 6) أوامر التنفيذ

```bash
node scripts/migrate-products.mjs
node scripts/simulate-brand-pages.mjs
npm run build
```

ثم فتح الصفحات الخمس في المتصفح والتأكد من معايير القبول.

---

## 7) الحالة المتوقعة بعد التنفيذ

- **3** منتجات تُنقل فعلياً بصورها (Boisee, Noir, Miracle).
- **1** منتج يُحذف من عساف (Aventus).
- **2** منتجات تُضاف لعبد الصمد القرشي (Hair Length Oil + التأكيد على Ranet).
- **1** منتج غير موجود (Body Oud Cardamom) → تقرير فقط.
- **4** منتجات تُثبَّت في الماجد للعود مع تصحيح مجلدات صورها.
- **5** منتجات كانت بالفعل في القرشي → تأكيد + إزالة أي نسخة من عراق.
