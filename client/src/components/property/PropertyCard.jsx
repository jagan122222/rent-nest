import { Link } from 'react-router-dom';
import { App, Button, Tag, Tooltip } from 'antd';
import {
  EnvironmentOutlined,
  HeartFilled,
  HeartOutlined,
  ExpandAltOutlined,
  SafetyCertificateFilled,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, resolveImageUrl, STATUS_COLORS } from '../../utils/formatters';

export default function PropertyCard({ property, onWishlistChange }) {
  const { isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const { message } = App.useApp();

  const isSaved = wishlistIds.includes(String(property._id));

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      message.info('Please sign in to save properties to your wishlist.');
      return;
    }
    try {
      const saved = await toggleWishlist(property._id);
      message.success(saved ? 'Saved to wishlist' : 'Removed from wishlist');
      if (onWishlistChange) onWishlistChange(property._id, saved);
    } catch (err) {
      message.error(err.response?.data?.message || 'Could not update wishlist');
    }
  };

  return (
    <Link
      to={`/properties/${property._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={resolveImageUrl(property.images?.[0])}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Tag color={property.listingType === 'Rental' ? 'indigo' : 'purple'} className="m-0 font-semibold">
            {property.listingType}
          </Tag>
          <Tag color={STATUS_COLORS[property.availabilityStatus] || 'default'} className="m-0 font-medium">
            {property.availabilityStatus}
          </Tag>
        </div>

        <Tooltip title={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}>
          <Button
            shape="circle"
            size="middle"
            onClick={handleWishlistClick}
            className="absolute top-3 right-3 border-none bg-white/90 shadow-sm hover:bg-white"
            icon={
              isSaved ? (
                <HeartFilled className="text-rose-500" />
              ) : (
                <HeartOutlined className="text-slate-600" />
              )
            }
          />
        </Tooltip>

        <div className="absolute bottom-3 left-3 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
          {property.category}
          {property.bhk && property.bhk !== 'N/A' ? ` • ${property.bhk}` : ''}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold text-indigo-700">
            {formatCurrency(property.rentAmount)}
            {property.listingType === 'Rental' && (
              <span className="text-xs font-normal text-slate-500"> / month</span>
            )}
          </span>
          {property.owner?.ownerVerification?.status === 'approved' && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <SafetyCertificateFilled /> Verified
            </span>
          )}
        </div>

        <h3 className="mb-1.5 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
          {property.title}
        </h3>

        <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-500">
          <EnvironmentOutlined className="shrink-0 text-slate-400" />
          <span className="truncate">
            {property.address?.locality}, {property.address?.city}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-medium">
            <ExpandAltOutlined /> {property.carpetArea} sq.ft
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {property.furnishingStatus}
          </span>
        </div>
      </div>
    </Link>
  );
}
