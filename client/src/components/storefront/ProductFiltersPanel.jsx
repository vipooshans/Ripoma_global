import React, { useEffect, useState } from 'react';
import CategoryFilter from './CategoryFilter';
import { X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popularity', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' }
];

const AVAILABILITY_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'in_stock', label: 'In Stock' },
  { value: 'out_of_stock', label: 'Out of Stock' }
];

/** Validates a price range; returns an error message or '' when valid. */
export const validatePriceRange = (min, max) => {
  const hasMin = min !== '' && min != null;
  const hasMax = max !== '' && max != null;
  const nMin = Number(min);
  const nMax = Number(max);
  if ((hasMin && (!Number.isFinite(nMin) || nMin < 0)) || (hasMax && (!Number.isFinite(nMax) || nMax < 0))) {
    return 'Prices must be 0 or more.';
  }
  if (hasMin && hasMax && nMin > nMax) return 'Min price must be less than or equal to Max.';
  return '';
};

/** Min/Max inputs that only apply the filter once the range is valid. */
const PriceRangeInputs = ({ minPrice, maxPrice, priceRange, onMinPriceChange, onMaxPriceChange }) => {
  const [min, setMin] = useState(minPrice ?? '');
  const [max, setMax] = useState(maxPrice ?? '');

  useEffect(() => setMin(minPrice ?? ''), [minPrice]);
  useEffect(() => setMax(maxPrice ?? ''), [maxPrice]);

  const error = validatePriceRange(min, max);

  const clean = (v) => String(v).replace(/[^0-9.]/g, ''); // no minus signs / exponent letters

  const handleMin = (v) => {
    const next = clean(v);
    setMin(next);
    if (!validatePriceRange(next, max)) {
      onMinPriceChange(next);
      if (String(max) !== String(maxPrice ?? '')) onMaxPriceChange(max);
    }
  };
  const handleMax = (v) => {
    const next = clean(v);
    setMax(next);
    if (!validatePriceRange(min, next)) {
      onMaxPriceChange(next);
      if (String(min) !== String(minPrice ?? '')) onMinPriceChange(min);
    }
  };
  const blockKeys = (e) => {
    if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
  };
  const inputCls = `w-full text-xs px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 ${
    error ? 'border-rose-400' : 'border-slate-200'
  }`;

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          inputMode="decimal"
          aria-label="Minimum price"
          aria-invalid={error ? 'true' : 'false'}
          placeholder={String(priceRange.min ?? 0)}
          value={min}
          onKeyDown={blockKeys}
          onChange={(e) => handleMin(e.target.value)}
          className={inputCls}
        />
        <span className="text-slate-400 text-xs">–</span>
        <input
          type="number"
          min={0}
          inputMode="decimal"
          aria-label="Maximum price"
          aria-invalid={error ? 'true' : 'false'}
          placeholder={String(priceRange.max ?? 0)}
          value={max}
          onKeyDown={blockKeys}
          onChange={(e) => handleMax(e.target.value)}
          className={inputCls}
        />
      </div>
      {error && <p className="mt-1.5 text-[11px] font-semibold text-rose-600" role="alert">{error}</p>}
    </div>
  );
};

const ProductFiltersPanel = ({
  sort,
  category,
  brand,
  minPrice,
  maxPrice,
  availability,
  categories = [],
  brands = [],
  priceRange = { min: 0, max: 0 },
  onSortChange,
  onCategoryChange,
  onBrandChange,
  onMinPriceChange,
  onMaxPriceChange,
  onAvailabilityChange,
  onClearAll,
  hasActiveFilters
}) => (
  <div className="space-y-6">
    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Sort By</p>
      <div className="space-y-1">
        {SORT_OPTIONS.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => onSortChange(s.value)}
            className={`w-full text-left text-xs px-3 py-2 rounded-lg transition-colors ${
              sort === s.value ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>

    {categories.length > 0 && (
      <CategoryFilter
        tree={categories}
        selectedId={category}
        onSelect={onCategoryChange}
      />
    )}

    {brands.length > 0 && (
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Brand</p>
        <select
          value={brand}
          onChange={(e) => onBrandChange(e.target.value)}
          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>
    )}

    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Price Range</p>
      <PriceRangeInputs
        minPrice={minPrice}
        maxPrice={maxPrice}
        priceRange={priceRange}
        onMinPriceChange={onMinPriceChange}
        onMaxPriceChange={onMaxPriceChange}
      />
    </div>

    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Availability</p>
      <div className="space-y-1">
        {AVAILABILITY_OPTIONS.map((opt) => (
          <button
            key={opt.value || 'all'}
            type="button"
            onClick={() => onAvailabilityChange(opt.value)}
            className={`w-full text-left text-xs px-3 py-2 rounded-lg transition-colors ${
              availability === opt.value ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>

    {hasActiveFilters && (
      <button
        type="button"
        onClick={onClearAll}
        className="w-full flex items-center justify-center gap-2 text-xs text-rose-600 hover:text-rose-700 font-bold py-2 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors"
      >
        <X size={12} /> Clear All Filters
      </button>
    )}
  </div>
);

export default ProductFiltersPanel;
