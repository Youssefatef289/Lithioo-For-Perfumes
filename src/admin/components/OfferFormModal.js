import React, { useEffect, useMemo, useState } from 'react';
import { useToast } from './ui/Toast';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import {
  createOffer,
  updateOffer,
  setSectionProducts,
} from '../../services/sections';
import {
  Button,
  Input,
  Textarea,
  Select,
  Switch,
  Modal,
  ImageUploader,
} from './ui';

/**
 * OfferFormModal
 * Shared create/edit modal for promotional offers.
 * Supports an optional brand link (offers.brand_id) in addition to section_id.
 */
export default function OfferFormModal({
  open,
  onClose,
  offer = null,
  defaultBrandId = '',
  defaultBrand = null,
  defaultSectionId = '',
  brands = [],
  sections = [],
  products = [],
  onSaved,
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [brandLocked, setBrandLocked] = useState(false);
  const [form, setForm] = useState({
    title_ar: '',
    title_en: '',
    description_ar: '',
    description_en: '',
    image_url: '',
    section_id: '',
    brand_id: '',
    start_date: '',
    end_date: '',
    discount_percentage: '',
    offer_link: '',
    is_active: true,
    selectedProductIds: [],
  });

  useEffect(() => {
    if (!open) return;

    if (offer) {
      setForm({
        title_ar: offer.title_ar || '',
        title_en: offer.title_en || '',
        description_ar: offer.description_ar || '',
        description_en: offer.description_en || '',
        image_url: offer.image_url || '',
        section_id: offer.section_id || '',
        brand_id: offer.brand_id || defaultBrandId || '',
        start_date: offer.start_date ? offer.start_date.slice(0, 10) : '',
        end_date: offer.end_date ? offer.end_date.slice(0, 10) : '',
        discount_percentage:
          offer.discount_percentage != null ? String(offer.discount_percentage) : '',
        offer_link: offer.offer_link || '',
        is_active: offer.is_active !== false,
        selectedProductIds: [],
      });
    } else {
      setForm({
        title_ar: '',
        title_en: '',
        description_ar: '',
        description_en: '',
        image_url: '',
        section_id: defaultSectionId || '',
        brand_id: defaultBrandId || '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        discount_percentage: '',
        offer_link: '',
        is_active: true,
        selectedProductIds: [],
      });
    }

    setBrandLocked(Boolean(offer?.brand_id || defaultBrandId));
  }, [open, offer, defaultBrandId, defaultSectionId]);

  const brandLabel = useMemo(() => {
    const found = brands.find((b) => b.id === form.brand_id);
    return (
      found?.name_en ||
      (defaultBrand && String(defaultBrand.id) === String(form.brand_id) ? defaultBrand.name_en : '') ||
      offer?.brands?.name_en ||
      ''
    );
  }, [brands, form.brand_id, defaultBrand, offer]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.title_ar && !form.title_en) {
      toast({
        message: 'عنوان العرض مطلوب / Offer title is required',
        type: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title_ar: form.title_ar || form.title_en,
        title_en: form.title_en || form.title_ar,
        description_ar: form.description_ar || null,
        description_en: form.description_en || null,
        image_url: form.image_url || null,
        section_id: form.section_id || null,
        brand_id: form.brand_id || null,
        start_date: form.start_date ? new Date(form.start_date).toISOString() : null,
        end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
        discount_percentage: form.discount_percentage
          ? Math.max(0, Math.min(100, Number(form.discount_percentage)))
          : null,
        offer_link: form.offer_link || null,
        is_active: form.is_active,
      };

      const persist = async (data) => {
        if (offer) {
          await updateOffer(offer.id, data);
        } else {
          await createOffer(data);
          if (form.selectedProductIds.length > 0 && form.section_id) {
            await setSectionProducts(form.section_id, form.selectedProductIds);
          }
        }
      };

      try {
        await persist(payload);
      } catch (err) {
        // Graceful fallback until migration 015_brand_offers.sql is applied.
        const message = String(err?.message || '');
        const missingBrandColumn =
          payload.brand_id &&
          /brand_id/i.test(message) &&
          /(column|schema cache|does not exist)/i.test(message);

        if (!missingBrandColumn) throw err;

        const withoutBrand = { ...payload };
        delete withoutBrand.brand_id;
        await persist(withoutBrand);
        toast({
          message:
            'تم حفظ العرض، لكن ربط العرض بالبراند يحتاج تطبيق migration 015_brand_offers.sql على قاعدة البيانات.',
          type: 'warning',
          duration: 7000,
        });
        onSaved?.();
        onClose?.();
        return;
      }

      toast({
        message: offer
          ? 'تم تحديث العرض / Offer updated'
          : 'تم إنشاء العرض بنجاح / Offer created',
        type: 'success',
      });

      onSaved?.();
      onClose?.();
    } catch (err) {
      console.error('Error saving offer:', err);
      toast({ message: err.message || 'حدث خطأ / An error occurred', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={offer ? 'تعديل العرض / Edit Offer' : 'إنشاء عرض / Create Offer'}
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            إلغاء / Cancel
          </Button>
          <Button type="submit" form="offer-form" variant="primary" loading={saving}>
            حفظ / Save
          </Button>
        </div>
      }
    >
      <form id="offer-form" onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="عنوان العرض (عربي) / Offer Title (Arabic)"
            value={form.title_ar}
            onChange={(e) => update('title_ar', e.target.value)}
            dir="rtl"
            required
          />
          <Input
            label="عنوان العرض (إنجليزي) / Offer Title (English)"
            value={form.title_en}
            onChange={(e) => update('title_en', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Textarea
            label="وصف العرض (عربي) / Description (Arabic)"
            rows={2}
            value={form.description_ar}
            onChange={(e) => update('description_ar', e.target.value)}
            dir="rtl"
          />
          <Textarea
            label="وصف العرض (إنجليزي) / Description (English)"
            rows={2}
            value={form.description_en}
            onChange={(e) => update('description_en', e.target.value)}
          />
        </div>

        <ImageUploader
          label="صورة بانر العرض / Offer Banner Image"
          value={form.image_url}
          onChange={async (file, preview) => {
            if (file && isSupabaseConfigured) {
              const ext = file.name.split('.').pop();
              const path = `offer-${Date.now()}.${ext}`;
              let res = await supabase.storage.from('products').upload(path, file);
              let bucketName = 'products';
              if (res.error) {
                res = await supabase.storage.from('product-images').upload(path, file);
                bucketName = 'product-images';
              }
              if (!res.error) {
                const { data } = supabase.storage.from(bucketName).getPublicUrl(path);
                update('image_url', data?.publicUrl || '');
                return;
              }
            }
            update('image_url', preview || '');
          }}
          onDelete={() => update('image_url', '')}
        />
        <Input
          placeholder="أو الصق رابط صورة البانر / Or paste banner image URL"
          value={form.image_url}
          onChange={(e) => update('image_url', e.target.value)}
          className="text-xs"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="نسبة الخصم (%) / Discount (%)"
            type="number"
            min="0"
            max="100"
            value={form.discount_percentage}
            onChange={(e) => update('discount_percentage', e.target.value)}
            placeholder="20"
          />
          <Input
            label="تاريخ البدء / Start Date"
            type="date"
            value={form.start_date}
            onChange={(e) => update('start_date', e.target.value)}
          />
          <Input
            label="تاريخ الانتهاء / End Date"
            type="date"
            value={form.end_date}
            onChange={(e) => update('end_date', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                البراند المرتبط / Linked Brand
              </label>
              {brandLocked && (
                <button
                  type="button"
                  onClick={() => setBrandLocked(false)}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  تغيير / Change
                </button>
              )}
            </div>
            {brandLocked ? (
              <div className="rounded-xl border border-brand/40 bg-brand/5 px-3.5 py-2.5 text-sm font-semibold text-brand">
                {brandLabel || '—'}
              </div>
            ) : (
              <Select value={form.brand_id} onChange={(e) => update('brand_id', e.target.value)}>
                <option value="">بدون براند محدد / No Brand</option>
                {brands.map((b) => (
                  <option key={b.id || b.slug} value={b.id || ''}>
                    {b.name_en}
                  </option>
                ))}
              </Select>
            )}
          </div>

          <Select
            label="القسم المرتبط / Associated Section"
            value={form.section_id}
            onChange={(e) => update('section_id', e.target.value)}
          >
            <option value="">بدون قسم محدد / None / Standalone</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name_en}
              </option>
            ))}
          </Select>
        </div>

        <Input
          label="رابط الحملة (اختياري) / Campaign Link (Optional)"
          value={form.offer_link}
          onChange={(e) => update('offer_link', e.target.value)}
          placeholder="https://..."
        />

        {!offer && form.section_id && products.length > 0 && (
          <div className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
            <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
              المنتجات المشمولة في هذا العرض / Products Included
            </label>
            <div className="max-h-36 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800">
              {products.slice(0, 50).map((prod) => {
                const isChecked = form.selectedProductIds.includes(prod.id);
                return (
                  <label
                    key={prod.id}
                    className="flex cursor-pointer items-center justify-between py-1.5 text-xs text-neutral-700 hover:text-brand dark:text-neutral-300"
                  >
                    <span>
                      {prod.name_en} {prod.name_ar ? `(${prod.name_ar})` : ''}
                    </span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        setForm((prev) => ({
                          ...prev,
                          selectedProductIds: isChecked
                            ? prev.selectedProductIds.filter((x) => x !== prod.id)
                            : [...prev.selectedProductIds, prod.id],
                        }));
                      }}
                      className="rounded text-brand focus:ring-brand"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Switch
            label="نشط الآن / Active"
            checked={form.is_active}
            onChange={(val) => update('is_active', val)}
          />
        </div>
      </form>
    </Modal>
  );
}
