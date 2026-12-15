import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { App, Button, Card, Empty, Popconfirm, Select, Spin, Table, Tag, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusCircleOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { formatCurrency, resolveImageUrl, STATUS_COLORS } from '../../utils/formatters';

export default function OwnerPropertiesPage() {
  const { message } = App.useApp();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/properties/owner/my');
      setProperties(data.properties || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleAvailabilityChange = async (id, availabilityStatus) => {
    try {
      const { data } = await api.patch(`/properties/${id}/availability`, { availabilityStatus });
      setProperties((prev) =>
        prev.map((p) => (p._id === id ? { ...p, availabilityStatus: data.property.availabilityStatus } : p))
      );
      message.success(`Availability updated to ${availabilityStatus}`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update availability');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      message.success('Property deleted');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete property');
    }
  };

  const columns = [
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <img
            src={resolveImageUrl(record.images?.[0])}
            alt=""
            className="h-12 w-16 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <div className="max-w-xs truncate font-semibold text-slate-900">{record.title}</div>
            <div className="text-xs text-slate-500">
              {record.category} • {record.listingType} • {record.address?.locality},{' '}
              {record.address?.city}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'rentAmount',
      key: 'rentAmount',
      render: (val, record) => (
        <span className="font-semibold text-indigo-700">
          {formatCurrency(val)}
          {record.listingType === 'Rental' ? '/mo' : ''}
        </span>
      ),
    },
    {
      title: 'Verification',
      key: 'verificationStatus',
      render: (_, record) => (
        <div>
          <Tag color={STATUS_COLORS[record.verificationStatus] || 'default'} className="capitalize">
            {record.verificationStatus}
          </Tag>
          {record.verificationNotes && (
            <div className="mt-1 max-w-[180px] truncate text-xs text-slate-500" title={record.verificationNotes}>
              {record.verificationNotes}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Availability',
      key: 'availabilityStatus',
      render: (_, record) => (
        <Select
          size="small"
          value={record.availabilityStatus}
          style={{ width: 125 }}
          onChange={(val) => handleAvailabilityChange(record._id, val)}
          options={[
            { label: 'Available', value: 'Available' },
            { label: 'Rented', value: 'Rented' },
            { label: 'Sold', value: 'Sold' },
            { label: 'Unavailable', value: 'Unavailable' },
          ]}
        />
      ),
    },
    {
      title: 'Engagement',
      key: 'stats',
      render: (_, record) => (
        <div className="text-xs text-slate-600">
          <div>{record.viewsCount || 0} views</div>
          <div>
            {record.enquiriesCount || 0} enquiries • {record.bookingsCount || 0} visits
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex items-center gap-1.5">
          <Tooltip title="Preview">
            <Link to={`/properties/${record._id}`}>
              <Button size="small" icon={<EyeOutlined />} />
            </Link>
          </Tooltip>
          <Tooltip title="Edit">
            <Link to={`/owner/properties/${record._id}/edit`}>
              <Button size="small" icon={<EditOutlined />} />
            </Link>
          </Tooltip>
          <Popconfirm
            title="Delete this property listing?"
            onConfirm={() => handleDelete(record._id)}
            okText="Delete"
            cancelText="Cancel"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Property Listings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, toggle availability, and monitor approval statuses
          </p>
        </div>
        <Link to="/owner/properties/new">
          <Button type="primary" icon={<PlusCircleOutlined />}>
            Add New Property
          </Button>
        </Link>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : properties.length === 0 ? (
          <Empty description="You haven't created any listings yet">
            <Link to="/owner/properties/new">
              <Button type="primary">Create First Listing</Button>
            </Link>
          </Empty>
        ) : (
          <Table
            rowKey="_id"
            dataSource={properties}
            columns={columns}
            scroll={{ x: 860 }}
            pagination={{ pageSize: 8 }}
          />
        )}
      </Card>
    </div>
  );
}
