# البرومبت الجاهز — قسم «شرقي / Oriental» في لوحة التحكم

> انسخ النص التالي كما هو وأرسله إلى الأداة أو الوكيل المطلوب (Integrafy أو أي وكيل برمجة).
> المشروع: **Lithioo Perfumes** — React + Supabase.

---

أنت مهندس Frontend وخبير Supabase تعمل على مشروع **Lithioo Perfumes**.
المطلوب تنفيذ المهمة التالية بالكامل، مع الحفاظ على بيانات المتجر الحالية وعدم كسر أي روابط قديمة.

## الهدف

1. إضافة قسم **«شرقي / Oriental»** إلى لوحة التحكم (Dashboard) وإلى قاعدة البيانات.
2. إضافة كل منتجات القسم الشرقي إلى قاعدة البيانات وربطها بالقسم الجديد.
3. إذا وُجد نفس المنتج مكررًا مرتين، احتفظ بالنسخة الأعلى سعرًا واحذف النسخة الأقل سعرًا.
4. التأكد من أن القسم يظهر في لوحة التحكم بعدد المنتجات الصحيح، وأن المتجر لا يتأثر.

## بنية قاعدة البيانات الحالية

- `public.sections`
  - `id`, `slug`, `name_en`, `name_ar`, `position`, `sort_order`, `is_active`
- `public.products`
  - `id`, `slug`, `name_en`, `name_ar`, `brand_id`, `section_id`, `base_price`, `is_active`, ...
- `public.section_products`
  - `section_id`, `product_id`, `position`
  - قيد فريد: `unique (section_id, product_id)`
- `public.product_sizes` مرتبطة بـ `products.id` بحذف متتالي (CASCADE).

## المطلوب تنفيذه بالترتيب

### 1) التأكد من وجود قسم Oriental

أضف/حدّث القسم بالقيم التالية:

| الحقل | القيمة |
|---|---|
| `slug` | `oriental` |
| `name_en` | `Oriental` |
| `name_ar` | `شرقي` |
| `position` | `4` |
| `sort_order` | `4` |
| `is_active` | `true` |

يجب أن يكون التنفيذ idempotent باستخدام `ON CONFLICT (slug) DO UPDATE`.

### 2) حذف النسخة المكررة الأقل سعرًا

قاعدة المقارنة:

- طبّع الاسم: `trim` + `lower` + إزالة الرموز والمسافات الزائدة.
- نفس المنتج = **نفس الاسم المطبّع + نفس البراند**.
- إذا وُجد أكثر من صف لنفس المنتج:
  - احتفظ بالصف **الأعلى سعرًا**.
  - احذف الصف **الأقل سعرًا**.
- لا تحذف منتجات مختلفة في الاسم أو البراند.
- لا تلمس الأسعار الأخرى.

الحالة المؤكدة في البيانات الحالية:

| المنتج | النسخة المحذوفة | السعر | النسخة المحتفظ بها | السعر |
|---|---|---|---|---|
| Daarej | `special-102` | 700 | `original-135` | 1500 |

> احذف `special-102` فقط بعد التأكد من وجود `original-135` بنفس الاسم والبراند وبسعر أعلى.

### 3) نقل منتجات القسم الشرقي القديم

- المنتجات القديمة كانت في القسم `special` (اسمه القديم Oriental Section).
- انقل كل منتجات `special` المتبقية إلى القسم `oriental`:
  - حدّث `products.section_id = oriental.id` لهذه المنتجات.
- أبقِ روابط `section_products` القديمة للقسم `special` حتى تعمل روابط المتجر القديمة مثل `?section=special`.
- أضف روابط جديدة في `section_products` للقسم `oriental` لكل منتج، مع `position` متسلسل يبدأ من 0.

### 4) قائمة المنتجات التي يجب أن تظهر في Oriental (43 منتجًا)

```text
Accento
Al Fares Al Asmar
Al Ghareeb
Al Hajar Al Aswad (The Black Stone)
Alf Leila Wa Leila (1001 Nights)
Amber Desire
Amber Malaki
Ana Abiyedh
Arabians Tonka
Baccarat Rouge 540
Bianco Latte
Black Afgano
Black Orchid
Deja Vu
Erba Pura
Gobar El Thahab
Hacivat
Hersh Laheeb
Historic Sahara
Imperial Valley
Jasphil Chill
Kalan
Khamrah
Layton
Manifesto
Megamare
Mukhalaat Maa El Thahab
Musk Al Tahara
Musk Al Tahara Pomegranate
Musk Cherry
Percival
Pomegranate Musk
Seqmesk
Shaghaf
She Oud
Silk Musk
Sir Al Khulood
Special Nisho
Strawberry Musk
Stronger With You Amber
Sweet Musk
Tuxedo
Xerjoff
```

> ملاحظة: `Pomegranate Musk` موجود لكنه غير مفعّل (`is_active = false`)؛ أبقه كما هو ولا تغيّر حالته.

### 5) التحقق النهائي (Acceptance Criteria)

نفّذ الاستعلامات التالية وتأكد من النتائج:

```sql
-- 1) عدد منتجات القسم الشرقي
select count(*) from public.products p
join public.sections s on s.id = p.section_id
where s.slug = 'oriental';
-- المتوقع: 43

-- 2) عدد روابط القسم الشرقي
select count(*) from public.section_products sp
join public.sections s on s.id = sp.section_id
where s.slug = 'oriental';
-- المتوقع: 43

-- 3) لا توجد نسخة مكررة أقل سعرًا
select lower(btrim(name_en)) as name_key, brand_id, count(*), min(base_price), max(base_price)
from public.products
group by 1, 2
having count(*) > 1;
-- المتوقع: لا صفوف

-- 4) روابط المتجر القديمة ما زالت تعمل
select count(*) from public.section_products sp
join public.sections s on s.id = sp.section_id
where s.slug = 'special';
-- المتوقع: 43
```

وتأكد يدويًا من:

- تبويب **«شرقي / Oriental»** في لوحة التحكم يعرض 43 منتجًا.
- تبويب **«مميز / Special»** القديم في المتجر (إن وُجد) لا يزال يعرض المنتجات.
- لا توجد أخطاء في الـ console، ولا تعارض في realtime subscriptions.
- لم تتغيّر أي أسعار أخرى، ولم تُحذف أي صور.

## قيود مهمة

- لا تحذف القسم `special` نفسه؛ أبقِه للتوافق مع الروابط القديمة.
- لا تحذف أي منتج إلا النسخة المكررة الأقل سعرًا.
- لا تغيّر `base_price` لأي منتج آخر.
- استخدم `service_role` فقط في سكربت الترحيل، ولا تضعه في كود الواجهة.
- اجعل الترحيل idempotent وقابلًا للتشغيل أكثر من مرة.
- بعد التنفيذ، شغّل `npm run build` (أو `npm test` إن وُجد) وتأكد من النجاح.

## مخرجات مطلوبة

1. ملف Migration جديد في `supabase/migrations/` باسم واضح.
2. سكربت تشغيل آمن في `scripts/` إن لزم.
3. تقرير مختصر يوضح:
   - عدد المنتجات التي نُقلت.
   - المنتج المكرر الذي حُذف.
   - نتائج استعلامات التحقق.
4. تأكيد أن لوحة التحكم تعرض القسم الشرقي بعدد المنتجات الصحيح.

---

**انتهى البرومبت.**
