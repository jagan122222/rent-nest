const SERVER_BASE = (
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') ||
  'http://localhost:5000'
).replace(/\/+$/, '');

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const resolveImageUrl = (src) => {
  if (!src) {
    return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80';
  }
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  return `${SERVER_BASE}${src.startsWith('/') ? '' : '/'}${src}`;
};

export const STATUS_COLORS = {
  approved: 'green',
  Approved: 'green',
  Available: 'green',
  Completed: 'blue',
  pending: 'gold',
  Pending: 'gold',
  'In Progress': 'blue',
  Open: 'cyan',
  rejected: 'red',
  Rejected: 'red',
  Cancelled: 'default',
  Closed: 'default',
  Unavailable: 'volcano',
  Rented: 'purple',
  Sold: 'magenta',
  unsubmitted: 'default',
};
