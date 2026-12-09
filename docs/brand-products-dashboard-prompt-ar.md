# البرومبت الجاهز — صفحة منتجات البراند داخل لوحة التحكم

> انسخ هذا النص كما هو وأرسله إلى وكيل البرمجة / الأداة المطلوبة.
> المشروع: **Lithioo Perfumes** — React + Supabase.

---

أنت مهندس Frontend وخبير Supabase تعمل على مشروع **Lithioo Perfumes**.

المطلوب تنفيذ الميزة التالية داخل **لوحة التحكم** فقط، مع الحفاظ على كل السلوك الحالي وعدم كسر صفحات المنتجات أو البراندات أو العروض.

## المشكلة الحالية

- في صفحة **البراندات** داخل لوحة التحكم:
  - الضغط على كارت البراند يفتح **مودال تعديل البراند** فقط.
  - لا توجد صفحة تعرض منتجات البراند.
- لا توجد طريقة سريعة لإضافة منتج وربطه بالبراند مباشرة من صفحة البراند.
- لا توجد طريقة لتعديل سعر منتج من داخل صفحة البراند.
- لا توجد طريقة لعمل عرض خاص ببراند معين.

## المطلوب

عند الضغط على أي براند في صفحة **البراندات**:

1. يتم فتح **صفحة منتجات البراند**.
2. أستطيع **إضافة منتج** جديد مرتبط بهذا البراند مباشرة.
3. أستطيع **تعديل سعر** أي منتج من داخل الصفحة بسرعة.
4. أستطيع **إنشاء عرض** خاص بهذا البراند.

## 1) صفحة البراندات — سلوك الضغط

### الملف
`src/admin/pages/BrandsPage.js`

### التغيير المطلوب

- استورد `useNavigate` من `react-router-dom`.
- عند الضغط على كارت البراند:
  - انتقل إلى `/admin/brands/:brandSlug`
  - استخدم `brand.slug` وليس `brand.name_en`.
- زر القلم `FiEdit2`:
  - يظل يفتح **مودال تعديل البراند**.
  - استخدم `e.stopPropagation()` حتى لا ينتقل للصفحة.
- زر الحذف:
  - يظل كما هو.
- أضف أيقونة أو زر صغير داخل الكارت باسم **«منتجات البراند»** أو أيقونة `FiPackage` تفتح نفس الصفحة.
- أضف `title` مناسبًا: «اضغط لعرض منتجات البراند».
- لا تحذف مودال تعديل البراند، فقط غيّر سلوك الضغط على الكارت نفسه.

## 2) Route جديد لصفحة منتجات البراند

### الملف
`src/admin/adminRoutes.js`

### المطلوب

- أنشئ صفحة جديدة:
  - `src/admin/pages/brands/BrandProductsPage.js`
- أضف Lazy import:

```js
export const BrandProductsPage = React.lazy(() => import('./pages/brands/BrandProductsPage'));
```

- أضف Route بعد `/brands`:

```js
{
  path: 'brands/:brandSlug',
  titleKey: 'brandProducts',
  Component: BrandProductsPage,
},
```

- لا تغيّر Route `/brands` نفسها.
- تأكد أن `/admin/brands/:brandSlug` محمي بنفس `ProtectedRoute`.

## 3) صفحة منتجات البراند — التصميم والوظائف

### الملف
`src/admin/pages/brands/BrandProductsPage.js`

### جلب البيانات

استخدم `brandSlug` من `useParams`.

```js
const { brandSlug } = useParams();
```

- جلب البراند:

```js
supabase
  .from('brands')
  .select('*')
  .eq('slug', brandSlug)
  .single();
```

- جلب منتجات البراند:

```js
supabase
  .from('products')
  .select(`
    id, slug, name_en, name_ar, notes, base_price, sale_price,
    discount_percent, discount_label, hide_sizes, in_stock, stock_status,
    is_active, is_featured, image_url, sort_order,
    section_products ( sections:section_id ( id, slug, name_en, name_ar ) ),
    product_sizes ( size_id, label_en, label_ar, price, in_stock )
  `)
  .eq('brand_id', brand.id)
  .order('sort_order', { ascending: true })
  .order('name_en', { ascending: true });
```

- استخدم `subscribeToProducts` من `src/services/products` لتحديث الصفحة تلقائيًا عند أي تغيير.
- استخدم `subscribeToSections` من `src/services/sections` لتحديث العروض المرتبطة بالبراند.
- إذا لم تكن Supabase مضبوطة، اعرض رسالة واضحة بدل صفحة فارغة.

### الهيدر

اعرض:

- زر رجوع إلى `/admin/brands`.
- لوجو البراند.
- `name_ar` و`name_en`.
- حالة البراند: نشط / غير نشط.
- عدد المنتجات.
- عدد المنتجات النشطة.
- عدد المنتجات غير المتوفرة.
- عدد العروض النشطة لهذا البراند.
- زر **«إضافة منتج»**.
- زر **«إنشاء عرض»**.

### شريط الأدوات

- بحث بالاسم الإنجليزي أو العربي أو الـ slug.
- فلتر الحالة: الكل / نشط / غير نشط / غير متوفر.
- فلتر القسم: الكل + أقسام المتجر.
- زر تحديث يدوي اختياري.

### جدول المنتجات

استخدم `DataTable` الموجود في `src/admin/components/ui/DataTable.js`.

الأعمدة المطلوبة:

| العمود | التفاصيل |
|---|---|
| الصورة | صورة مصغرة |
| اسم المنتج | `name_en` + `name_ar` |
| النوتات | `notes` إن وجدت |
| الأقسام | Badges للأقسام |
| السعر | **قابل للتعديل المباشر** |
| سعر العرض | `sale_price` إن وجد |
| المخزون | Switch |
| الحالة | Switch |
| إجراءات | تعديل / تكرار / حذف |

- ترقيم صفحات 15 منتجًا.
- Empty state مع زر «أضف أول منتج».
- Loading skeleton.
- دعم RTL وترجمة عربية/إنجليزية.

## 4) إضافة منتج مرتبط بالبراند

### من صفحة البراند

زر **«إضافة منتج»** يفتح:

```js
navigate(`/admin/products/new?brand=${encodeURIComponent(brand.slug)}&returnTo=${encodeURIComponent(`/admin/brands/${brand.slug}`)}`);
```

### تعديل ProductFormPage

الملف:
`src/admin/pages/products/ProductFormPage.js`

المطلوب:

- استخدم `useSearchParams` من `react-router-dom`.
- اقرأ:
  - `brand`: قد يكون `slug` أو `id`.
  - `returnTo`: مسار العودة.
  - `section`: اختياري (لإصلاح تمرير القسم الحالي).
- بعد تحميل قائمة البراندات:
  - ابحث عن البراند بالـ slug أو الـ id.
  - اضبط `formData.brand_id` تلقائيًا.
- اعرض شارة واضحة: **«المنتج سيُضاف إلى براند: [اسم البراند]»**.
- اجعل تغيير البراند ممكنًا فقط عند الضغط على «تغيير البراند» حتى لا يخطئ المستخدم.
- عند الحفظ أو الإلغاء:
  - إذا وُجد `returnTo`، ارجع إليه.
  - وإلا ارجع إلى `/admin/products` كالمعتاد.
- إذا وُجد `section`، أضفه إلى `selectedSectionIds` تلقائيًا.
- لا تكسر إنشاء منتج عادي بدون براند.

## 5) تعديل السعر مباشرة من صفحة البراند

### المطلوب

- استخرج مكوّن تعديل السعر الموجود داخل `ProductsPage.js` إلى مكوّن مشترك:

```text
src/admin/components/InlinePriceCell.js
```

- المكوّن يستقبل:
  - `product`
  - `currencyLabel`
  - `language`
  - `toast`
  - `onUpdated`
- عند الضغط على السعر:
  - يتحول إلى Input.
  - Enter يحفظ، Escape يلغي.
- عند الحفظ:
  - تحقق أن السعر رقم >= 0.
  - حدّث `products.base_price`.
  - حدّث الحالة محليًا فورًا (Optimistic UI).
  - اعرض Toast نجاح.
  - في حالة الخطأ: ارجع للسعر القديم واعرض Toast خطأ.
- أضف اختياريًا زرًا صغيرًا لتعديل `sale_price` مع التحقق:
  - `sale_price` لا يكون أكبر من `base_price`.
- استخدم نفس المكوّن في `ProductsPage.js` لتجنب التكرار.

## 6) إنشاء عرض خاص بالبراند

### الوضع الحالي

جدول `offers` مرتبط بـ `section_id` فقط، ولا يوجد `brand_id`.

### المطلوب — Migration جديدة

أنشئ:

```text
supabase/migrations/015_brand_offers.sql
```

المحتوى:

```sql
alter table public.offers
  add column if not exists brand_id uuid references public.brands(id) on delete cascade;

create index if not exists offers_brand_idx on public.offers(brand_id);
```

- لا تحذف `section_id`.
- اجعل `brand_id` nullable حتى لا تتأثر العروض القديمة.
- أضف `brand_id` إلى `select` و`create` و`update` في `src/services/sections.js`.
- أضف `brands:brand_id ( id, slug, name_en, name_ar )` في `fetchOffers` إن احتجت.

### واجهة العرض

- استخرج مودال العرض الموجود داخل `ProductsPage.js` إلى:

```text
src/admin/components/OfferFormModal.js
```

- المودال يستقبل:
  - `open`
  - `offer` (للتعديل)
  - `defaultBrandId`
  - `onClose`
  - `onSaved`
- الحقول:
  - عنوان عربي / إنجليزي
  - وصف عربي / إنجليزي
  - صورة بانر
  - نسبة الخصم
  - تاريخ البداية والنهاية
  - رابط الحملة
  - نشط / متوقف
- عند الفتح من صفحة البراند:
  - `brand_id` يكون مثبتًا على البراند الحالي.
  - اعرض اسم البراند كشارة مقفولة.
  - لا تسمح بتغييره إلا بزر «تغيير».
- عند الحفظ:
  - أنشئ/حدّث صفًا في `offers` مع `brand_id`.
  - حدّث قائمة العروض في الصفحة.
- اعرض في صفحة البراند قسم **«عروض هذا البراند»**:
  - العنوان
  - نسبة الخصم
  - التواريخ
  - الحالة
  - تعديل / إيقاف / حذف

### ربط العرض بالمتجر (إن أمكن)

- في `fetchOffers`، أعد `brand_id`.
- في `ProductCatalog` أو `ProductCard`:
  - إذا وُجد عرض نشط لهذا البراند وضمن التاريخ، اعرض Badge خصم.
  - إذا كان `discount_percentage` موجودًا، يمكن حساب السعر المعروض = `base_price - (base_price * discount / 100)`.
- لا تكسر عروض الأقسام القديمة التي تعتمد على `section_id`.

## 7) الملفات المتوقع تعديلها

```text
src/admin/adminRoutes.js
src/admin/pages/BrandsPage.js
src/admin/pages/brands/BrandProductsPage.js          (جديد)
src/admin/pages/products/ProductFormPage.js
src/admin/pages/products/ProductsPage.js
src/admin/components/InlinePriceCell.js              (جديد)
src/admin/components/OfferFormModal.js               (جديد)
src/admin/i18n/adminTranslations.js
src/services/sections.js
supabase/migrations/015_brand_offers.sql             (جديد)
```

## 8) معايير القبول

يجب أن تتحقق كل النقاط التالية:

1. الضغط على كارت براند في `/admin/brands` يفتح `/admin/brands/:brandSlug`.
2. زر القلم يفتح مودال تعديل البراند فقط، ولا ينتقل للصفحة.
3. صفحة البراند تعرض منتجات هذا البراند فقط.
4. زر «إضافة منتج» يفتح صفحة منتج جديد والبراند مُختار مسبقًا.
5. بعد حفظ المنتج الجديد، يرجع المستخدم إلى صفحة البراند ويظهر المنتج فيها.
6. تعديل السعر من الجدول يحفظ في `products.base_price` ويظهر فورًا.
7. زر «إنشاء عرض» ينشئ صفًا في `offers` مع `brand_id` الصحيح.
8. عرض البراند يظهر في قسم «عروض هذا البراند».
9. الصفحة تعمل بالعربية والإنجليزية وRTL.
10. لا توجد أخطاء في Console ولا تحذيرات React عن `key` أو controlled inputs.
11. `npm run build` ينجح.
12. لا تتأثر صفحات `/admin/products` و`/admin/brands` القديمة.

## 9) خطوات اختبار يدوية

1. افتح `/admin/brands`.
2. اضغط على براند مثل **Lattafa**.
3. تأكد أن الرابط أصبح `/admin/brands/lattafa`.
4. اضغط «إضافة منتج».
5. تأكد أن البراند ظاهر ومُختار.
6. احفظ المنتج، وتأكد من الرجوع لصفحة البراند وظهور المنتج.
7. عدّل سعر المنتج من الجدول، ثم أعد تحميل الصفحة وتأكد من ثبات السعر.
8. اضغط «إنشاء عرض»، واملأ العنوان ونسبة الخصم، واحفظ.
9. تأكد من ظهور العرض في قسم عروض البراند.
10. افتح `/admin/products` وتأكد أن كل شيء يعمل كما كان.

## 10) قيود مهمة

- لا تحذف أو تعيد تسمية أي Route قديم.
- لا تغيّر شكل أو سلوك مودال تعديل البراند.
- لا تحذف أي منتج عند حذف براند؛ السلوك الحالي يفك الارتباط فقط، حافظ عليه.
- استخدم `service_role` فقط في السكربتات، وليس في كود الواجهة.
- لا تضع مفاتيح Supabase في الكود.
- اجعل كل التغييرات idempotent وقابلة للتشغيل أكثر من مرة.
- حافظ على التصميم الحالي Tailwind ونفس نمط الـ Cards والـ Tables.

---

**انتهى البرومبت.**
