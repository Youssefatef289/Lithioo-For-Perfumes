import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiArrowRight,
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiCopy,
  FiTag,
  FiPause,
  FiPlay,
  FiRefreshCw,
} from 'react-icons/fi';
import { useAdminLang } from '../../contexts/AdminLangContext';
import { useToast } from '../../components/ui/Toast';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import {
  fetchSections,
  fetchOffers,
  updateOffer,
  deleteOffer,
  subscribeToSections,
} from '../../../services/sections';
import { subscribeToProducts } from '../../../services/products';
import InlinePriceCell from '../../components/InlinePriceCell';
import OfferFormModal from '../../components/OfferFormModal';
import {
  Button,
  Input,
  Select,
  Switch,
  DataTable,
  ConfirmDialog,
  Badge,
  Card,
  Skeleton,
  EmptyState,
} from '../../components/ui';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PRODUCT_SELECT = `
  id, slug, name_en, name_ar, notes, base_price, sale_price,
  discount_percent, discount_label, hide_sizes, in_stock, stock_status,
  is_active, is_featured, is_new, image_url, sort_order, brand_id, section_id,
  sections:section_id ( id, slug, name_en, name_ar ),
  section_products ( section_id, sections:section_id ( id, slug, name_en, name_ar ) ),
  product_sizes ( size_id, label_en, label_ar, price, in_stock )
`;

const SECTION_LABELS = {
  women: { ar: 'حريمي', en: 'Women' },
  men: { ar: 'رجالي', en: 'Men' },
  original: { ar: 'أصلي', en: 'Original' },
  'new-luxury': { ar: 'فاخر جديد', en: 'New Luxury' },
  oriental: { ar: 'شرقي', en: 'Oriental' },
  eastern: { ar: 'شرقي', en: 'Eastern' },
  special: { ar: 'مميز', en: 'Special' },
  variety: { ar: 'منتجات متنوعة', en: 'Various' },
  miscellaneous: { ar: 'منتجات متنوعة', en: 'Miscellaneous' },
  'new-diverse': { ar: 'تشكيلة جديدة', en: 'New Collection' },
};

function sectionLabel(slug, language) {
  const entry = SECTION_LABELS[slug];
  if (entry) return language === 'ar' ? entry.ar : entry.en;
  return slug || '—';
}

function sectionColor(slug) {
  if (slug === 'women') return 'pink';
  if (slug === 'men') return 'blue';
  if (slug === 'original' || slug === 'new-luxury') return 'purple';
  if (slug === 'oriental' || slug === 'eastern' || slug === 'special') return 'amber';
  if (slug === 'variety' || slug === 'new-diverse' || slug === 'miscellaneous') return 'emerald';
  return 'gray';
}

export default function BrandProductsPage() {
  const { brandSlug } = useParams();
  const navigate = useNavigate();
  const { t, language, isRTL } = useAdminLang();
  const toast = useToast();
  const isAr = language === 'ar';

  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [sections, setSections] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [productPage, setProductPage] = useState(1);

  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [deleteProductTarget, setDeleteProductTarget] = useState(null);
  const [deleteOfferTarget, setDeleteOfferTarget] = useState(null);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setNotConfigured(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Resolve brand by slug first (matches the Brands page links), then by id.
      let brandRow = null;
      const { data: bySlug, error: slugErr } = await supabase
        .from('brands')
        .select('*')
        .eq('slug', brandSlug || '')
        .maybeSingle();
      if (slugErr) throw slugErr;
      brandRow = bySlug;

      if (!brandRow && UUID_RE.test(brandSlug || '')) {
        const { data: byId, error: idErr } = await supabase
          .from('brands')
          .select('*')
          .eq('id', brandSlug)
          .maybeSingle();
        if (idErr) throw idErr;
        brandRow = byId;
      }

      if (!brandRow) {
        setBrand(null);
        setNotFound(true);
        setLoading(false);
        return;
      }

      setBrand(brandRow);
      setNotFound(false);

      const [prodRes, sectionList, offerList] = await Promise.all([
        supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('brand_id', brandRow.id)
          .order('sort_order', { ascending: true })
          .order('name_en', { ascending: true }),
        fetchSections(),
        fetchOffers(),
      ]);

      if (prodRes.error) throw prodRes.error;

      const flatProducts = (prodRes.data || []).map((p) => {
        const primary = p.sections?.slug;
        const linked = (p.section_products || [])
          .map((sp) => sp.sections?.slug)
          .filter(Boolean);
        const allSections = Array.from(new Set([primary, ...linked].filter(Boolean)));
        return {
          ...p,
          all_sections: allSections,
          section_slug: primary || allSections[0] || '',
        };
      });

      setProducts(flatProducts);
      setSections(sectionList || []);
      setOffers((offerList || []).filter((o) => o.brand_id === brandRow.id));
    } catch (err) {
      console.error('BrandProductsPage load error:', err);
      toast({ message: err.message || t.common.error, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [brandSlug, t.common.error, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live sync with product, section and offer changes.
  useEffect(() => {
    let unsubProducts = () => {};
    let unsubSections = () => {};
    try {
      unsubProducts = subscribeToProducts(loadData);
    } catch (e) {
      console.warn('BrandProductsPage products subscribe notice:', e);
    }
    try {
      unsubSections = subscribeToSections(loadData);
    } catch (e) {
      console.warn('BrandProductsPage sections subscribe notice:', e);
    }
    return () => {
      if (typeof unsubProducts === 'function') unsubProducts();
      if (typeof unsubSections === 'function') unsubSections();
    };
  }, [loadData]);

  useEffect(() => {
    setProductPage(1);
  }, [search, statusFilter, sectionFilter]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.is_active !== false).length;
    const outOfStock = products.filter(
      (p) => p.stock_status === 'out_of_stock' || p.in_stock === false
    ).length;
    return {
      total,
      active,
      outOfStock,
      offers: offers.filter((o) => o.is_active !== false).length,
    };
  }, [products, offers]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        String(p.name_en || '').toLowerCase().includes(q) ||
        String(p.name_ar || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.notes || '').toLowerCase().includes(q);

      const isOut = p.stock_status === 'out_of_stock' || p.in_stock === false;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && p.is_active !== false) ||
        (statusFilter === 'inactive' && p.is_active === false) ||
        (statusFilter === 'out_of_stock' && isOut);

      const matchesSection =
        sectionFilter === 'all' || (p.all_sections || []).includes(sectionFilter);

      return matchesSearch && matchesStatus && matchesSection;
    });
  }, [products, search, statusFilter, sectionFilter]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / 15));
    if (productPage > totalPages) setProductPage(totalPages);
  }, [filteredProducts.length, productPage]);

  const addProduct = () => {
    const slug = brand?.slug || brandSlug;
    navigate(
      `/admin/products/new?brand=${encodeURIComponent(slug)}&returnTo=${encodeURIComponent(
        `/admin/brands/${brandSlug}`
      )}`
    );
  };

  const editProductPath = (product) =>
    `/admin/products/${product.id || product.slug}?returnTo=${encodeURIComponent(
      `/admin/brands/${brandSlug}`
    )}`;

  const handleToggleStock = async (product, nextValue) => {
    const previous = product.in_stock;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, in_stock: nextValue, stock_status: nextValue ? 'in_stock' : 'out_of_stock' } : p))
    );
    if (!isSupabaseConfigured) return;
    try {
      const { error } = await supabase
        .from('products')
        .update({ in_stock: nextValue, stock_status: nextValue ? 'in_stock' : 'out_of_stock' })
        .eq('id', product.id);
      if (error) throw error;
    } catch (err) {
      console.error('Toggle stock error:', err);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, in_stock: previous } : p))
      );
      toast({ message: err.message || t.common.error, type: 'error' });
    }
  };

  const handleToggleActive = async (product, nextValue) => {
    const previous = product.is_active;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, is_active: nextValue } : p))
    );
    if (!isSupabaseConfigured) return;
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: nextValue })
        .eq('id', product.id);
      if (error) throw error;
    } catch (err) {
      console.error('Toggle active error:', err);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: previous } : p))
      );
      toast({ message: err.message || t.common.error, type: 'error' });
    }
  };

  const handleDuplicate = async (product) => {
    if (!isSupabaseConfigured || !brand) return;
    const newSlug = `${product.slug || 'product'}-copy-${Date.now().toString().slice(-5)}`;
    const copy = {
      slug: newSlug,
      name_en: `${product.name_en} (Copy)`,
      name_ar: product.name_ar ? `${product.name_ar} (نسخة)` : null,
      notes: product.notes || null,
      brand_id: brand.id,
      section_id: product.section_id || null,
      base_price: product.base_price,
      sale_price: product.sale_price,
      hide_sizes: product.hide_sizes,
      in_stock: product.in_stock,
      stock_status: product.stock_status || 'in_stock',
      is_active: false,
      image_url: product.image_url,
    };
    try {
      const { error } = await supabase.from('products').insert(copy);
      if (error) throw error;
      toast({ message: isAr ? 'تم تكرار المنتج' : 'Product duplicated', type: 'success' });
      loadData();
    } catch (err) {
      console.error('Duplicate product error:', err);
      toast({ message: err.message || t.common.error, type: 'error' });
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteProductTarget) return;
    const target = deleteProductTarget;
    setDeleteProductTarget(null);
    setProducts((prev) => prev.filter((p) => p.id !== target.id));
    if (!isSupabaseConfigured) return;
    try {
      await supabase.from('section_products').delete().eq('product_id', target.id);
      await supabase.from('product_sizes').delete().eq('product_id', target.id);
      const { error } = await supabase.from('products').delete().eq('id', target.id);
      if (error) throw error;
      toast({ message: isAr ? 'تم حذف المنتج بنجاح' : 'Product deleted', type: 'success' });
    } catch (err) {
      console.error('Delete product error:', err);
      toast({ message: err.message || t.common.error, type: 'error' });
      loadData();
    }
  };

  const openOfferModal = (offer = null) => {
    setEditingOffer(offer);
    setOfferModalOpen(true);
  };

  const handleToggleOfferActive = async (offer) => {
    const nextValue = !offer.is_active;
    setOffers((prev) =>
      prev.map((o) => (o.id === offer.id ? { ...o, is_active: nextValue } : o))
    );
    try {
      await updateOffer(offer.id, { is_active: nextValue });
      toast({
        message: nextValue
          ? isAr ? 'تم تفعيل العرض' : 'Offer activated'
          : isAr ? 'تم إيقاف العرض مؤقتاً' : 'Offer paused',
        type: 'info',
      });
    } catch (err) {
      loadData();
    }
  };

  const handleDeleteOffer = async () => {
    if (!deleteOfferTarget) return;
    const target = deleteOfferTarget;
    setDeleteOfferTarget(null);
    setOffers((prev) => prev.filter((o) => o.id !== target.id));
    try {
      await deleteOffer(target.id);
      toast({ message: isAr ? 'تم حذف العرض' : 'Offer deleted', type: 'success' });
    } catch (err) {
      loadData();
    }
  };

  const productColumns = [
    {
      key: 'image_url',
      label: isAr ? 'الصورة' : 'Image',
      width: 'w-14',
      render: (val, row) => (
        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800">
          {val ? (
            <img src={val} alt={row.name_en} className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-neutral-300">—</div>
          )}
        </div>
      ),
    },
    {
      key: 'name_en',
      label: t.products.name,
      render: (val, row) => (
        <div>
          <Link
            to={editProductPath(row)}
            className="font-semibold text-neutral-900 hover:text-brand dark:text-white"
          >
            {val}
          </Link>
          {row.name_ar && (
            <p className="line-clamp-1 text-xs text-neutral-500" dir="rtl">
              {row.name_ar}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'notes',
      label: isAr ? 'النوتات' : 'Notes',
      render: (val) => (
        <span className="line-clamp-1 text-xs text-neutral-500">{val || '—'}</span>
      ),
    },
    {
      key: 'all_sections',
      label: t.products.section,
      render: (val, row) => {
        const list = row.all_sections || [row.section_slug];
        if (!list.length) return <span className="text-xs text-neutral-400">—</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {list.map((slug) => (
              <Badge key={slug} color={sectionColor(slug)}>
                {sectionLabel(slug, language)}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: 'base_price',
      label: t.products.price,
      render: (val, row) => (
        <InlinePriceCell
          product={row}
          currencyLabel={t.common.egp}
          language={language}
          toast={toast}
          onUpdated={(updated) => {
            setProducts((prev) =>
              prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
            );
          }}
        />
      ),
    },
    {
      key: 'in_stock',
      label: t.products.stock,
      render: (val, row) => (
        <Switch checked={val} onChange={(next) => handleToggleStock(row, next)} />
      ),
    },
    {
      key: 'is_active',
      label: t.products.active,
      render: (val, row) => (
        <Switch checked={val} onChange={(next) => handleToggleActive(row, next)} />
      ),
    },
  ];

  if (notConfigured) {
    return (
      <EmptyState
        title={isAr ? 'Supabase غير مُهيأ' : 'Supabase is not configured'}
        description={
          isAr
            ? 'أضف مفاتيح Supabase في ملف .env لعرض منتجات البراند.'
            : 'Add your Supabase keys to the .env file to load brand products.'
        }
        action={
          <Button variant="outline" onClick={() => navigate('/admin/brands')}>
            {isAr ? 'رجوع للبراندات' : 'Back to Brands'}
          </Button>
        }
      />
    );
  }

  if (notFound && !loading) {
    return (
      <EmptyState
        title={isAr ? 'البراند غير موجود' : 'Brand not found'}
        description={
          isAr
            ? `لم يتم العثور على براند بالمعرف "${brandSlug}".`
            : `No brand was found for "${brandSlug}".`
        }
        action={
          <Button variant="outline" onClick={() => navigate('/admin/brands')}>
            {isAr ? 'رجوع للبراندات' : 'Back to Brands'}
          </Button>
        }
      />
    );
  }

  if (loading && !brand) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/brands')}
            className="mt-1 rounded-xl border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-400"
            title={isAr ? 'رجوع للبراندات' : 'Back to Brands'}
          >
            {isRTL ? <FiArrowRight size={18} /> : <FiArrowLeft size={18} />}
          </button>

          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-800">
            {brand?.logo_url ? (
              <img src={brand.logo_url} alt={brand.name_en} className="max-h-full max-w-full object-contain" />
            ) : (
              <span className="text-xs font-bold text-neutral-400">{brand?.name_en}</span>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              {isAr ? brand?.name_ar || brand?.name_en : brand?.name_en}
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {isAr ? brand?.name_en : brand?.name_ar} · <span className="font-mono">{brand?.slug}</span>
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Badge color={brand?.is_active !== false ? 'green' : 'gray'}>
                {brand?.is_active !== false
                  ? isAr ? 'نشط' : 'Active'
                  : isAr ? 'غير نشط' : 'Inactive'}
              </Badge>
              <Badge color="gray">
                {stats.total} {isAr ? 'منتج' : 'products'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="md" onClick={() => loadData()} title={isAr ? 'تحديث' : 'Refresh'}>
            <FiRefreshCw size={16} />
          </Button>
          <Button variant="outline" size="md" onClick={() => openOfferModal()}>
            <FiTag size={16} />
            {isAr ? 'إنشاء عرض' : 'Create Offer'}
          </Button>
          <Button variant="primary" size="md" onClick={addProduct}>
            <FiPlus size={16} />
            {isAr ? 'إضافة منتج' : 'Add Product'}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-neutral-500">{isAr ? 'إجمالي المنتجات' : 'Total Products'}</p>
          <p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500">{isAr ? 'المنتجات النشطة' : 'Active Products'}</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{stats.active}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500">{isAr ? 'غير متوفر' : 'Out of Stock'}</p>
          <p className="mt-1 text-2xl font-bold text-red-500">{stats.outOfStock}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-neutral-500">{isAr ? 'العروض النشطة' : 'Active Offers'}</p>
          <p className="mt-1 text-2xl font-bold text-brand">{stats.offers}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="relative">
          <Input
            placeholder={isAr ? 'ابحث بالاسم أو المعرف...' : 'Search name or slug...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ps-9"
          />
          <FiSearch className="absolute start-3 top-3 text-neutral-400" size={16} />
        </div>

        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">{isAr ? 'كل الحالات' : 'All statuses'}</option>
          <option value="active">{isAr ? 'نشط' : 'Active'}</option>
          <option value="inactive">{isAr ? 'غير نشط' : 'Inactive'}</option>
          <option value="out_of_stock">{isAr ? 'غير متوفر' : 'Out of stock'}</option>
        </Select>

        <Select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
          <option value="all">{isAr ? 'كل الأقسام' : 'All sections'}</option>
          {sections.map((s) => (
            <option key={s.id || s.slug} value={s.slug || s.id}>
              {isAr && s.name_ar ? s.name_ar : s.name_en}
            </option>
          ))}
        </Select>
      </div>

      {/* Products table */}
      {!loading && products.length === 0 ? (
        <EmptyState
          title={isAr ? 'لا توجد منتجات لهذا البراند' : 'No products for this brand yet'}
          description={
            isAr
              ? 'أضف أول منتج لهذا البراند ليظهر في المتجر.'
              : 'Add the first product for this brand to publish it on the store.'
          }
          action={
            <Button variant="primary" onClick={addProduct}>
              <FiPlus size={16} />
              {isAr ? 'أضف أول منتج' : 'Add first product'}
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={productColumns}
          data={filteredProducts}
          loading={loading}
          page={productPage}
          perPage={15}
          onPageChange={setProductPage}
          actions={(row) => (
            <div className="flex items-center gap-1">
              <Link to={editProductPath(row)}>
                <button
                  type="button"
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-brand dark:hover:bg-neutral-800"
                  title={t.common.edit}
                >
                  <FiEdit2 size={14} />
                </button>
              </Link>
              <button
                type="button"
                onClick={() => handleDuplicate(row)}
                className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-brand dark:hover:bg-neutral-800"
                title={t.products.duplicate}
              >
                <FiCopy size={14} />
              </button>
              <button
                type="button"
                onClick={() => setDeleteProductTarget(row)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                title={t.common.delete}
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          )}
          emptyMessage={isAr ? 'لا توجد نتائج مطابقة للفلاتر.' : 'No products match the current filters.'}
        />
      )}

      {/* Brand offers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            {isAr ? `عروض هذا البراند (${offers.length})` : `Offers for this brand (${offers.length})`}
          </h2>
          <Button size="sm" variant="primary" onClick={() => openOfferModal()}>
            <FiPlus size={14} />
            {isAr ? 'عرض جديد' : 'New Offer'}
          </Button>
        </div>

        {offers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-200 p-10 text-center dark:border-neutral-800">
            <FiTag size={30} className="mx-auto text-neutral-400" />
            <p className="mt-2 text-sm text-neutral-500">
              {isAr
                ? 'لا توجد عروض لهذا البراند بعد. أنشئ عرضاً ليظهر في المتجر.'
                : 'No offers for this brand yet. Create one to feature it in the store.'}
            </p>
            <Button size="sm" variant="outline" className="mt-4" onClick={() => openOfferModal()}>
              {isAr ? 'إنشاء أول عرض' : 'Create first offer'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => {
              const title = isAr
                ? offer.title_ar || offer.title_en
                : offer.title_en || offer.title_ar;
              const desc = isAr ? offer.description_ar : offer.description_en;
              return (
                <div
                  key={offer.id}
                  className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
                >
                  {offer.image_url ? (
                    <div className="mb-3 h-32 w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                      <img src={offer.image_url} alt={title} className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="mb-3 flex h-24 w-full items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <FiTag size={26} />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h3>
                    <Badge color={offer.is_active ? 'green' : 'gray'}>
                      {offer.is_active ? (isAr ? 'نشط' : 'Active') : isAr ? 'متوقف' : 'Paused'}
                    </Badge>
                  </div>

                  {desc && <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{desc}</p>}

                  {offer.discount_percentage != null && (
                    <p className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {isAr
                        ? `خصم: ${offer.discount_percentage}%`
                        : `Discount: ${offer.discount_percentage}%`}
                    </p>
                  )}

                  {(offer.start_date || offer.end_date) && (
                    <p className="mt-1 text-[11px] text-neutral-400">
                      {offer.start_date ? offer.start_date.slice(0, 10) : '—'}
                      {' → '}
                      {offer.end_date ? offer.end_date.slice(0, 10) : '—'}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-3 dark:border-neutral-800">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleOfferActive(offer)}
                        className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-brand dark:hover:bg-neutral-800"
                        title={offer.is_active ? (isAr ? 'إيقاف' : 'Pause') : isAr ? 'تفعيل' : 'Activate'}
                      >
                        {offer.is_active ? <FiPause size={15} /> : <FiPlay size={15} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openOfferModal(offer)}
                        className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-brand dark:hover:bg-neutral-800"
                        title={t.common.edit}
                      >
                        <FiEdit2 size={15} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteOfferTarget(offer)}
                      className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
                      title={t.common.delete}
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Shared offer modal */}
      <OfferFormModal
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        offer={editingOffer}
        defaultBrandId={brand?.id || ''}
        defaultBrand={brand}
        brands={brand ? [brand] : []}
        sections={sections}
        products={products}
        onSaved={loadData}
      />

      {/* Product delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleteProductTarget)}
        onClose={() => setDeleteProductTarget(null)}
        onConfirm={handleDeleteProduct}
        title={t.common.delete}
        message={
          isAr
            ? `هل أنت متأكد من حذف المنتج "${deleteProductTarget?.name_en || ''}"؟`
            : `Are you sure you want to delete "${deleteProductTarget?.name_en || ''}"?`
        }
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        dangerous
      />

      {/* Offer delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleteOfferTarget)}
        onClose={() => setDeleteOfferTarget(null)}
        onConfirm={handleDeleteOffer}
        title={isAr ? 'حذف العرض' : 'Delete Offer'}
        message={
          isAr
            ? 'هل أنت متأكد من حذف هذا العرض الترويجي؟'
            : 'Are you sure you want to delete this offer?'
        }
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        dangerous
      />
    </div>
  );
}
