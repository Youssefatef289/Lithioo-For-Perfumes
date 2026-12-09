# تقرير ترحيل قسم «شرقي / Oriental»

- **التاريخ:** 2026-12-04
- **المشروع:** Lithioo Perfumes
- **الملف التنفيذي:** `scripts/apply-oriental-section.mjs`
- **ملف الـ Migration:** `supabase/migrations/014_populate_oriental_section.sql`
- **نسخة احتياطية قبل التنفيذ:** `reports/oriental-section-backup-pre-migration.json`

## ما تم تنفيذه

1. التأكد من وجود قسم `oriental` بالقيم:
   - `name_en = Oriental`
   - `name_ar = شرقي`
   - `sort_order = 4`
   - `is_active = true`

2. حذف النسخة المكررة الأقل سعرًا:
   - **المحذوف:** `special-102` — Daarej — 700 EGP
   - **المحتفظ به:** `original-135` — Daarej — 1500 EGP
   - السبب: نفس الاسم ونفس البراند، مع وجود نسختين؛ القاعدة تحتفظ بالأعلى سعرًا.

3. نقل **43 منتجًا** من القسم القديم `special` إلى القسم `oriental`
   عبر تحديث `products.section_id`.

4. الحفاظ على **43 رابطًا** في `section_products` للقسم القديم `special`
   حتى تعمل روابط المتجر القديمة مثل `?section=special`.

5. إنشاء **43 رابطًا** جديدًا في `section_products` للقسم `oriental`
   مع ترتيب `position` متسلسل من 0 إلى 42.

## نتائج التحقق

| الفحص | النتيجة |
|---|---|
| عدد منتجات `oriental` | **43** |
| عدد روابط `oriental` | **43** |
| عدد روابط `special` القديمة | **43** |
| تكرارات الاسم + البراند | **لا يوجد** |
| إجمالي المنتجات بعد الحذف | **205** (كان 206) |

## ملاحظات

- لم يتم تغيير أي سعر آخر.
- لم يتم حذف أي صور أو أحجام.
- `Pomegranate Musk` بقي غير مفعّل (`is_active = false`) كما كان.
- القسم `special` بقي موجودًا للتوافق مع الروابط القديمة، لكنه لم يعد القسم الأساسي لمنتجات الشرق.
- البرومبت الجاهز للإرسال موجود في: `docs/oriental-section-prompt-ar.md`.
