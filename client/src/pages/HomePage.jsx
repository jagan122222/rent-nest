import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Select, Spin } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import api from '../api/axios';
import PropertyCard from '../components/property/PropertyCard';

export default function HomePage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [listingType, setListingType] = useState('');

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [propRes, filterRes] = await Promise.all([
          api.get('/properties', { params: { limit: 6 } }),
          api.get('/properties/filters'),
        ]);
        setFeatured(propRes.data.properties || []);
        setCities(filterRes.data.cities || []);
      } catch {
        // Handled cleanly with empty state
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const handleQuickSearch = () => {
    const params = new URLSearchParams();
    if (searchText.trim()) params.set('q', searchText.trim());
    if (selectedCity) params.set('city', selectedCity);
    if (listingType) params.set('listingType', listingType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-16 text-white sm:py-24">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#818cf8_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-4 py-1 text-xs font-semibold tracking-wide text-indigo-200">
              <SafetyCertificateOutlined /> Admin-Verified Owners &amp; Properties
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find Your Next Home with Complete Transparency
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">
              RentNest simplifies house rentals, commercial leases, and property sales with verified
              owners, real-time owner chat, and seamless visit scheduling.
            </p>

            {/* Quick Search Bar */}
            <div className="mt-8 rounded-2xl bg-white p-3 shadow-xl">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <Input
                    size="large"
                    placeholder="Search locality, title, or amenities..."
                    prefix={<SearchOutlined className="text-slate-400" />}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onPressEnter={handleQuickSearch}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Select
                    size="large"
                    allowClear
                    placeholder="All Cities"
                    value={selectedCity || undefined}
                    onChange={(val) => setSelectedCity(val || '')}
                    className="w-full text-left"
                    options={cities.map((c) => ({ label: c, value: c }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Select
                    size="large"
                    allowClear
                    placeholder="Rent / Sale"
                    value={listingType || undefined}
                    onChange={(val) => setListingType(val || '')}
                    className="w-full text-left"
                    options={[
                      { label: 'Rental', value: 'Rental' },
                      { label: 'Sale', value: 'Sale' },
                    ]}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="primary"
                    size="large"
                    block
                    icon={<SearchOutlined />}
                    onClick={handleQuickSearch}
                  >
                    Search
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
              <SafetyCertificateOutlined />
            </div>
            <h3 className="text-lg font-bold text-slate-900">100% Verified Listings</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Every property owner and listing goes through administrator review before going live
              publicly on RentNest.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
              <MessageOutlined />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Real-Time Owner Chat</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Connect directly with property owners via live Socket.IO messaging with typing
              indicators and read receipts.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
              <CheckCircleOutlined />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Effortless Visit Bookings</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Pick a preferred date and time slot, share move-in plans, and track booking approvals
              in real time.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Verified Properties</h2>
            <p className="text-sm text-slate-500">
              Explore hand-picked apartments, villas, commercial spaces, and plots
            </p>
          </div>
          <Link to="/properties">
            <Button type="link" icon={<ArrowRightOutlined />} iconPosition="end">
              View All
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spin size="large" />
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            No verified properties available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
