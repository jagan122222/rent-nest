import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Empty, Pagination, Spin } from 'antd';
import api from '../api/axios';
import PropertyCard from '../components/property/PropertyCard';
import PropertyFilters from '../components/property/PropertyFilters';

const DEFAULT_FILTERS = {
  q: '',
  city: '',
  locality: '',
  category: '',
  listingType: '',
  bhk: '',
  furnishingStatus: '',
  availabilityStatus: '',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
  page: 1,
};

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    category: searchParams.get('category') || '',
    listingType: searchParams.get('listingType') || '',
    bhk: searchParams.get('bhk') || '',
    furnishingStatus: searchParams.get('furnishingStatus') || '',
    availabilityStatus: searchParams.get('availabilityStatus') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  }));

  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0 });
  const [filterOptions, setFilterOptions] = useState({ cities: [], localities: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/properties/filters')
      .then(({ data }) => setFilterOptions(data))
      .catch(() => {});
  }, []);

  const fetchProperties = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const cleanParams = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          cleanParams[k] = v;
        }
      });
      const { data } = await api.get('/properties', { params: cleanParams });
      setProperties(data.properties || []);
      setPagination(data.pagination || { page: 1, limit: 12, total: 0 });
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'newest')) {
        params.set(k, String(v));
      }
    });
    setSearchParams(params, { replace: true });

    const timer = setTimeout(() => {
      fetchProperties(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, fetchProperties, setSearchParams]);

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Explore Properties</h1>
        <p className="mt-1 text-sm text-slate-500">
          Filter verified rentals, homes for sale, commercial spaces, and residential plots
        </p>
      </div>

      <PropertyFilters
        filters={filters}
        filterOptions={filterOptions}
        onChange={setFilters}
        onReset={handleReset}
      />

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <strong>{properties.length}</strong> of <strong>{pagination.total}</strong>{' '}
          verified properties
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" />
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16">
          <Empty description="No properties match your filters. Try adjusting search criteria." />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>

          {pagination.total > pagination.limit && (
            <div className="flex justify-center pt-4">
              <Pagination
                current={pagination.page}
                pageSize={pagination.limit}
                total={pagination.total}
                showSizeChanger={false}
                onChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
