import React, { useEffect, useState } from 'react';
import { FiCheck, FiEdit2, FiX } from 'react-icons/fi';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

/**
 * InlinePriceCell
 * Quick inline editor for a product's base_price and sale_price.
 * Used by both the main Products page and the Brand products page.
 */
export default function InlinePriceCell({
  product,
  currencyLabel = 'EGP',
  language = 'en',
  toast,
  onUpdated,
  allowSaleEdit = true,
}) {
  const isAr = language === 'ar';
  const [editingField, setEditingField] = useState(null); // 'base_price' | 'sale_price'
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingField === 'base_price') setValue(product.base_price ?? '');
    if (editingField === 'sale_price') setValue(product.sale_price ?? '');
  }, [product.base_price, product.sale_price, editingField]);

  const startEdit = (field) => {
    setEditingField(field);
    setValue(field === 'base_price' ? (product.base_price ?? '') : (product.sale_price ?? ''));
  };

  const cancel = () => setEditingField(null);

  const handleSave = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!editingField) return;

    const nextValue = value === '' ? null : Number(value);
    if (nextValue !== null && (!Number.isFinite(nextValue) || nextValue < 0)) {
      toast?.({
        message: isAr ? 'أدخل سعراً صحيحاً أكبر من أو يساوي صفر' : 'Enter a valid price (0 or more)',
        type: 'warning',
      });
      return;
    }

    if (
      editingField === 'sale_price' &&
      nextValue !== null &&
      product.base_price != null &&
      nextValue > Number(product.base_price)
    ) {
      toast?.({
        message: isAr ? 'سعر العرض لا يمكن أن يكون أكبر من السعر الأساسي' : 'Sale price cannot be greater than the base price',
        type: 'warning',
      });
      return;
    }

    const previous = { base_price: product.base_price, sale_price: product.sale_price };
    setSaving(true);
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('products')
          .update({ [editingField]: nextValue })
          .eq('id', product.id);
        if (error) throw error;
      }
      onUpdated?.({ ...product, [editingField]: nextValue });
      setEditingField(null);
      toast?.({
        message: isAr ? 'تم تحديث السعر بنجاح' : 'Price updated successfully',
        type: 'success',
      });
    } catch (err) {
      console.error('Inline price update error:', err);
      onUpdated?.({ ...product, ...previous });
      toast?.({ message: err.message || (isAr ? 'تعذر تحديث السعر' : 'Could not update price'), type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (editingField) {
    return (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave(e);
            if (e.key === 'Escape') cancel();
          }}
          autoFocus
          className="w-20 rounded border border-brand px-1.5 py-0.5 text-xs font-semibold text-neutral-900 focus:outline-none dark:bg-neutral-800 dark:text-white"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded bg-brand p-1 text-white hover:bg-brand/90 disabled:opacity-50"
          title={isAr ? 'حفظ السعر' : 'Save Price'}
        >
          <FiCheck size={12} />
        </button>
        <button
          type="button"
          onClick={cancel}
          className="rounded bg-neutral-200 p-1 text-neutral-600 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-300"
          title={isAr ? 'إلغاء' : 'Cancel'}
        >
          <FiX size={12} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {product.sale_price ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => startEdit('sale_price')}
            className="group flex items-center gap-1 font-bold text-brand"
            title={isAr ? 'انقر لتعديل سعر العرض' : 'Click to edit sale price'}
          >
            {Number(product.sale_price).toLocaleString()} {currencyLabel}
            <FiEdit2 size={11} className="opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
          <button
            type="button"
            onClick={() => startEdit('base_price')}
            className="group flex items-center gap-1 text-xs text-neutral-400 line-through"
            title={isAr ? 'انقر لتعديل السعر الأساسي' : 'Click to edit base price'}
          >
            {Number(product.base_price).toLocaleString()}
            <FiEdit2 size={10} className="opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => startEdit('base_price')}
          className="group flex items-center gap-1.5"
          title={isAr ? 'انقر لتعديل السعر مباشرة' : 'Click to edit price directly'}
        >
          <span className="font-semibold text-neutral-900 dark:text-white">
            {product.base_price != null && product.base_price !== ''
              ? `${Number(product.base_price).toLocaleString()} ${currencyLabel}`
              : '—'}
          </span>
          <FiEdit2
            size={12}
            className="text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100"
          />
        </button>
      )}

      {allowSaleEdit && !product.sale_price && (
        <button
          type="button"
          onClick={() => startEdit('sale_price')}
          className="self-start text-[10px] font-semibold text-neutral-400 hover:text-brand"
          title={isAr ? 'إضافة سعر عرض' : 'Add sale price'}
        >
          {isAr ? '+ سعر عرض' : '+ sale price'}
        </button>
      )}
    </div>
  );
}
