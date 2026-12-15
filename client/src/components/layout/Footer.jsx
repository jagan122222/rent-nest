import { Link } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <HomeOutlined className="text-indigo-600" />
          <span>RentNest</span>
          <span className="font-normal text-slate-400">
            – Simplifying House Rental and Property Listings
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/properties" className="hover:text-indigo-600">
            Explore Listings
          </Link>
          <Link to="/register" className="hover:text-indigo-600">
            List Your Property
          </Link>
          <span>© {new Date().getFullYear()} RentNest</span>
        </div>
      </div>
    </footer>
  );
}
