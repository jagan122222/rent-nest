import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Empty, Spin } from 'antd';
import api from '../../api/axios';
import PropertyCard from '../../components/property/PropertyCard';

export default function WishlistPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setProperties(data.wishlist || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleWishlistChange = (propertyId, saved) => {
    if (!saved) {
      setProperties((prev) => prev.filter((p) => p._id !== propertyId));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-500">
          Properties you saved to compare and revisit anytime
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" />
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16">
          <Empty description="Your wishlist is empty">
            <Link to="/properties">
              <Button type="primary">Browse Properties</Button>
            </Link>
          </Empty>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              onWishlistChange={handleWishlistChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
