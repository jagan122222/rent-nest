import { Button, Input, InputNumber, Select } from 'antd';
import { ClearOutlined, SearchOutlined } from '@ant-design/icons';

export default function PropertyFilters({
  filters,
  filterOptions,
  onChange,
  onReset,
}) {
  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value || '', page: 1 });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          size="large"
          allowClear
          placeholder="Search title, locality, amenities..."
          prefix={<SearchOutlined className="text-slate-400" />}
          value={filters.q}
          onChange={(e) => handleField('q', e.target.value)}
          className="lg:col-span-2"
        />

        <Select
          size="large"
          allowClear
          showSearch
          placeholder="City"
          value={filters.city || undefined}
          onChange={(val) => handleField('city', val)}
          options={(filterOptions.cities || []).map((c) => ({ label: c, value: c }))}
        />

        <Select
          size="large"
          allowClear
          showSearch
          placeholder="Locality"
          value={filters.locality || undefined}
          onChange={(val) => handleField('locality', val)}
          options={(filterOptions.localities || []).map((l) => ({ label: l, value: l }))}
        />

        <Select
          size="large"
          allowClear
          placeholder="Category"
          value={filters.category || undefined}
          onChange={(val) => handleField('category', val)}
          options={[
            { label: 'Residential', value: 'Residential' },
            { label: 'Commercial', value: 'Commercial' },
            { label: 'Land/Plot', value: 'Land/Plot' },
          ]}
        />

        <Select
          size="large"
          allowClear
          placeholder="Listing Type"
          value={filters.listingType || undefined}
          onChange={(val) => handleField('listingType', val)}
          options={[
            { label: 'Rental', value: 'Rental' },
            { label: 'Sale', value: 'Sale' },
          ]}
        />

        <Select
          size="large"
          allowClear
          placeholder="BHK Config"
          value={filters.bhk || undefined}
          onChange={(val) => handleField('bhk', val)}
          options={[
            { label: '1BHK', value: '1BHK' },
            { label: '2BHK', value: '2BHK' },
            { label: '3BHK+', value: '3BHK+' },
            { label: 'N/A (Commercial/Plot)', value: 'N/A' },
          ]}
        />

        <Select
          size="large"
          allowClear
          placeholder="Furnishing Status"
          value={filters.furnishingStatus || undefined}
          onChange={(val) => handleField('furnishingStatus', val)}
          options={[
            { label: 'Unfurnished', value: 'Unfurnished' },
            { label: 'Semi-Furnished', value: 'Semi-Furnished' },
            { label: 'Fully Furnished', value: 'Fully Furnished' },
          ]}
        />

        <Select
          size="large"
          allowClear
          placeholder="Availability"
          value={filters.availabilityStatus || undefined}
          onChange={(val) => handleField('availabilityStatus', val)}
          options={[
            { label: 'Available', value: 'Available' },
            { label: 'Rented', value: 'Rented' },
            { label: 'Sold', value: 'Sold' },
            { label: 'Unavailable', value: 'Unavailable' },
          ]}
        />

        <InputNumber
          size="large"
          min={0}
          placeholder="Min Price (₹)"
          value={filters.minPrice !== '' ? Number(filters.minPrice) : null}
          onChange={(val) => handleField('minPrice', val ?? '')}
          className="w-full"
        />

        <InputNumber
          size="large"
          min={0}
          placeholder="Max Price (₹)"
          value={filters.maxPrice !== '' ? Number(filters.maxPrice) : null}
          onChange={(val) => handleField('maxPrice', val ?? '')}
          className="w-full"
        />

        <div className="flex gap-2">
          <Select
            size="large"
            value={filters.sort || 'newest'}
            onChange={(val) => handleField('sort', val)}
            className="flex-1"
            options={[
              { label: 'Newest First', value: 'newest' },
              { label: 'Price: Low to High', value: 'price_asc' },
              { label: 'Price: High to Low', value: 'price_desc' },
              { label: 'Largest Area', value: 'area_desc' },
            ]}
          />
          <Button size="large" icon={<ClearOutlined />} onClick={onReset} title="Reset Filters">
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
