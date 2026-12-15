import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { App, Button, Card, Popconfirm, Select, Spin, Table, Tabs, Tag } from 'antd';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { formatCurrency, formatDate, resolveImageUrl, STATUS_COLORS } from '../../utils/formatters';

export default function AdminRecordsPage() {
  const { message } = App.useApp();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const [propRes, bookRes] = await Promise.all([
        api.get('/admin/properties'),
        api.get('/admin/bookings', {
          params: bookingStatusFilter ? { status: bookingStatusFilter } : {},
        }),
      ]);
      setProperties(propRes.data.properties || []);
      setBookings(bookRes.data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [bookingStatusFilter]);

  const handleDeleteProperty = async (id) => {
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      message.success('Property record deleted');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete property');
    }
  };

  const propertyColumns = [
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <img
            src={resolveImageUrl(record.images?.[0])}
            alt=""
            className="h-11 w-14 shrink-0 rounded-lg object-cover"
          />
          <div>
            <div className="max-w-xs truncate font-semibold text-slate-900">{record.title}</div>
            <div className="text-xs text-slate-500">
              {record.address?.locality}, {record.address?.city}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Owner',
      key: 'owner',
      render: (_, record) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800">{record.owner?.name}</div>
          <div className="text-slate-500">{record.owner?.email}</div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'rentAmount',
      key: 'rentAmount',
      render: (val) => formatCurrency(val),
    },
    {
      title: 'Availability',
      dataIndex: 'availabilityStatus',
      key: 'availabilityStatus',
      render: (val) => <Tag color={STATUS_COLORS[val] || 'default'}>{val}</Tag>,
    },
    {
      title: 'Verification',
      dataIndex: 'verificationStatus',
      key: 'verificationStatus',
      render: (val) => (
        <Tag color={STATUS_COLORS[val] || 'default'} className="capitalize">
          {val}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1.5">
          <Link to={`/properties/${record._id}`}>
            <Button size="small" icon={<EyeOutlined />} />
          </Link>
          <Popconfirm
            title="Delete this property record?"
            onConfirm={() => handleDeleteProperty(record._id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ];

  const bookingColumns = [
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div>
          <div className="max-w-xs truncate font-semibold text-slate-900">
            {record.property?.title}
          </div>
          <div className="text-xs text-slate-500">{record.property?.address?.city}</div>
        </div>
      ),
    },
    {
      title: 'Tenant',
      key: 'tenant',
      render: (_, record) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800">{record.contactName}</div>
          <div className="text-slate-500">{record.contactPhone}</div>
        </div>
      ),
    },
    {
      title: 'Owner',
      key: 'owner',
      render: (_, record) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800">{record.owner?.name}</div>
          <div className="text-slate-500">{record.owner?.phone}</div>
        </div>
      ),
    },
    {
      title: 'Visit Date',
      key: 'visitDate',
      render: (_, record) => (
        <div>
          <div className="font-medium">{formatDate(record.visitDate)}</div>
          <div className="text-xs text-slate-500">{record.visitTimeSlot}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={STATUS_COLORS[status] || 'default'}>{status}</Tag>,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Property &amp; Booking Records</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor all property records and platform-wide visit booking statuses
        </p>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : (
          <Tabs
            items={[
              {
                key: 'properties',
                label: `Property Records (${properties.length})`,
                children: (
                  <Table
                    rowKey="_id"
                    dataSource={properties}
                    columns={propertyColumns}
                    scroll={{ x: 860 }}
                    pagination={{ pageSize: 10 }}
                  />
                ),
              },
              {
                key: 'bookings',
                label: `All Bookings (${bookings.length})`,
                children: (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <Select
                        allowClear
                        placeholder="Filter booking status"
                        style={{ width: 200 }}
                        value={bookingStatusFilter || undefined}
                        onChange={(val) => setBookingStatusFilter(val || '')}
                        options={[
                          { label: 'Pending', value: 'Pending' },
                          { label: 'Approved', value: 'Approved' },
                          { label: 'Completed', value: 'Completed' },
                          { label: 'Rejected', value: 'Rejected' },
                          { label: 'Cancelled', value: 'Cancelled' },
                        ]}
                      />
                    </div>
                    <Table
                      rowKey="_id"
                      dataSource={bookings}
                      columns={bookingColumns}
                      scroll={{ x: 820 }}
                      pagination={{ pageSize: 10 }}
                    />
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>
    </div>
  );
}
