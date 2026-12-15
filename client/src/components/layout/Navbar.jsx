import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Badge, Button, Drawer, Dropdown, Tag } from 'antd';
import {
  HomeOutlined,
  SearchOutlined,
  HeartOutlined,
  MessageOutlined,
  CalendarOutlined,
  DashboardOutlined,
  PlusCircleOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuOutlined,
  TeamOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalUnread, connected } = useSocket();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const getRoleLinks = () => {
    if (!isAuthenticated || !user) return [];
    if (user.role === 'tenant') {
      return [
        { to: '/wishlist', label: 'Wishlist', icon: <HeartOutlined /> },
        { to: '/tenant/enquiries', label: 'Enquiries', icon: <CalendarOutlined /> },
        { to: '/tenant/bookings', label: 'My Visits', icon: <CalendarOutlined /> },
      ];
    }
    if (user.role === 'owner') {
      return [
        { to: '/owner/dashboard', label: 'Dashboard', icon: <DashboardOutlined /> },
        { to: '/owner/properties', label: 'My Listings', icon: <AppstoreOutlined /> },
        { to: '/owner/properties/new', label: 'Add Property', icon: <PlusCircleOutlined /> },
        { to: '/owner/leads', label: 'Leads & Visits', icon: <TeamOutlined /> },
      ];
    }
    if (user.role === 'admin') {
      return [
        { to: '/admin/dashboard', label: 'Admin Hub', icon: <DashboardOutlined /> },
        { to: '/admin/verifications', label: 'Verifications', icon: <SafetyCertificateOutlined /> },
        { to: '/admin/users', label: 'Users', icon: <TeamOutlined /> },
        { to: '/admin/records', label: 'Records', icon: <AppstoreOutlined /> },
      ];
    }
    return [];
  };

  const roleLinks = getRoleLinks();

  const userMenuItems = user
    ? [
        {
          key: 'role-info',
          disabled: true,
          label: (
            <div className="py-1">
              <div className="font-semibold text-slate-900">{user.name}</div>
              <div className="text-xs text-slate-500">{user.email}</div>
              <Tag color="geekblue" className="mt-1 capitalize">
                {user.role}
              </Tag>
            </div>
          ),
        },
        { type: 'divider' },
        ...(user.role !== 'admin'
          ? [
              {
                key: 'messages',
                icon: <MessageOutlined />,
                label: `Messages${totalUnread > 0 ? ` (${totalUnread})` : ''}`,
                onClick: () => navigate('/messages'),
              },
            ]
          : []),
        {
          key: 'logout',
          icon: <LogoutOutlined />,
          danger: true,
          label: 'Sign out',
          onClick: handleLogout,
        },
      ]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <HomeOutlined className="text-lg" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Rent<span className="text-indigo-600">Nest</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink to="/properties" className={navLinkClass}>
              <SearchOutlined />
              Browse Properties
            </NavLink>
            {roleLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              {user.role !== 'admin' && (
                <Link
                  to="/messages"
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60"
                >
                  <Badge count={totalUnread} size="small" offset={[4, -2]}>
                    <MessageOutlined className="text-base text-indigo-600" />
                  </Badge>
                  <span>Messages</span>
                  <span
                    title={connected ? 'Live chat connected' : 'Connecting...'}
                    className={`h-2 w-2 rounded-full ${
                      connected ? 'bg-emerald-500' : 'bg-amber-400'
                    }`}
                  />
                </Link>
              )}

              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
                <Button className="flex items-center gap-2" icon={<UserOutlined />}>
                  <span className="max-w-[130px] truncate">{user.name}</span>
                </Button>
              </Dropdown>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button type="text">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button type="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {isAuthenticated && user.role !== 'admin' && (
            <Link to="/messages" className="p-2">
              <Badge count={totalUnread} size="small">
                <MessageOutlined className="text-lg text-slate-700" />
              </Badge>
            </Link>
          )}
          <Button
            type="text"
            icon={<MenuOutlined className="text-lg" />}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          />
        </div>
      </div>

      <Drawer
        title="RentNest Navigation"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={290}
      >
        <div className="flex flex-col gap-2">
          <NavLink
            to="/properties"
            className={navLinkClass}
            onClick={() => setDrawerOpen(false)}
          >
            <SearchOutlined /> Browse Properties
          </NavLink>

          {roleLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={navLinkClass}
              onClick={() => setDrawerOpen(false)}
            >
              {item.icon} {item.label}
            </NavLink>
          ))}

          {isAuthenticated && user.role !== 'admin' && (
            <NavLink
              to="/messages"
              className={navLinkClass}
              onClick={() => setDrawerOpen(false)}
            >
              <MessageOutlined />
              <span>Messages</span>
              {totalUnread > 0 && <Tag color="red">{totalUnread}</Tag>}
            </NavLink>
          )}

          <div className="my-3 border-t border-slate-200 pt-3">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="font-semibold text-slate-900">{user.name}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                  <Tag color="geekblue" className="mt-1 capitalize">
                    {user.role}
                  </Tag>
                </div>
                <Button danger block icon={<LogoutOutlined />} onClick={handleLogout}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setDrawerOpen(false)}>
                  <Button block>Sign In</Button>
                </Link>
                <Link to="/register" onClick={() => setDrawerOpen(false)}>
                  <Button type="primary" block>
                    Create Account
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </header>
  );
}
