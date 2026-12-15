import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { App, Button, Card, Empty, Popconfirm, Spin, Table, Tag } from 'antd';
import api from '../../api/axios';
import { formatDate, STATUS_COLORS } from '../../utils/formatters';

export default function TenantBookingsPage() {
  const { message } = App.useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings');
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? data.booking : b)));
      message.success('Visit booking cancelled');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const columns = [
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div>
          <Link
            to={`/properties/${record.property?._id}`}
            className="font-semibold text-indigo-600 hover:underline"
          >
            {record.property?.title || 'Property'}
          </Link>
          <div className="text-xs text-slate-500">
            {record.property?.address?.locality}, {record.property?.address?.city}
          </div>
        </div>
      ),
    },
    {
      title: 'Visit Schedule',
      key: 'visit',
      render: (_, record) => (
        <div>
          <div className="font-medium text-slate-800">{formatDate(record.visitDate)}</div>
          <div className="text-xs text-slate-500">{record.visitTimeSlot}</div>
        </div>
      ),
    },
    {
      title: 'Preferred Move-In',
      dataIndex: 'preferredMoveInDate',
      key: 'moveIn',
      render: (val) => formatDate(val),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => (
        <div>
          <Tag color={STATUS_COLORS[record.status] || 'default'}>{record.status}</Tag>
          {record.ownerNotes && (
            <div className="mt-1 text-xs text-slate-500">Owner: {record.ownerNotes}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Owner Contact',
      key: 'owner',
      render: (_, record) => (
        <div className="text-xs text-slate-600">
          <div className="font-medium text-slate-800">{record.owner?.name}</div>
          <div>{record.owner?.phone}</div>
        </div>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        ['Pending', 'Approved'].includes(record.status) ? (
          <Popconfirm
            title="Cancel this visit request?"
            onConfirm={() => handleCancel(record._id)}
            okText="Yes, Cancel"
            cancelText="No"
          >
            <Button danger size="small">
              Cancel Request
            </Button>
          </Popconfirm>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Scheduled Visits</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track visit request approvals and cancel eligible bookings anytime
        </p>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : bookings.length === 0 ? (
          <Empty description="No property visits scheduled yet">
            <Link to="/properties">
              <Button type="primary">Find Properties to Visit</Button>
            </Link>
          </Empty>
        ) : (
          <Table
            rowKey="_id"
            dataSource={bookings}
            columns={columns}
            scroll={{ x: 760 }}
            pagination={{ pageSize: 8 }}
          />
        )}
      </Card>
    </div>
  );
}
