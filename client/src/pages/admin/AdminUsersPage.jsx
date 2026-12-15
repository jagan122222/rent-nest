import { useCallback, useEffect, useState } from 'react';
import { App, Button, Card, Input, Popconfirm, Select, Spin, Switch, Table, Tag } from 'antd';
import { DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { formatDate, STATUS_COLORS } from '../../utils/formatters';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { message } = App.useApp();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.q = search.trim();
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadUsers();
    }, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleRoleChange = async (userId, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}`, { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      message.success('User role updated');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update user role');
    }
  };

  const handleToggleActive = async (userId, isActive) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}`, { isActive });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      message.success(isActive ? 'User activated' : 'User deactivated');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      message.success('User account deleted');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (_, record) => (
        <div>
          <div className="font-semibold text-slate-900">{record.name}</div>
          <div className="text-xs text-slate-500">
            {record.email} • {record.phone || 'No phone'}
          </div>
        </div>
      ),
    },
    {
      title: 'Role',
      key: 'role',
      render: (_, record) => (
        <Select
          size="small"
          value={record.role}
          disabled={record._id === currentUser?._id}
          style={{ width: 120 }}
          onChange={(val) => handleRoleChange(record._id, val)}
          options={[
            { label: 'Tenant', value: 'tenant' },
            { label: 'Owner', value: 'owner' },
            { label: 'Admin', value: 'admin' },
          ]}
        />
      ),
    },
    {
      title: 'Owner Verification',
      key: 'ownerVerification',
      render: (_, record) =>
        record.role === 'owner' ? (
          <Tag
            color={STATUS_COLORS[record.ownerVerification?.status] || 'default'}
            className="capitalize"
          >
            {record.ownerVerification?.status || 'unsubmitted'}
          </Tag>
        ) : (
          <span className="text-xs text-slate-400">N/A</span>
        ),
    },
    {
      title: 'Active',
      key: 'isActive',
      render: (_, record) => (
        <Switch
          checked={record.isActive}
          disabled={record._id === currentUser?._id}
          onChange={(checked) => handleToggleActive(record._id, checked)}
        />
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (val) => formatDate(val),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        record._id === currentUser?._id ? (
          <Tag color="geekblue">You</Tag>
        ) : (
          <Popconfirm
            title="Delete this user and all their properties/bookings?"
            onConfirm={() => handleDeleteUser(record._id)}
            okText="Delete"
            cancelText="Cancel"
          >
            <Button danger size="small" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Account Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          View registered users, update roles, toggle status, or delete accounts
        </p>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        <div className="mb-4 flex flex-wrap gap-3">
          <Input
            allowClear
            placeholder="Search name, email, or phone..."
            prefix={<SearchOutlined className="text-slate-400" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Select
            allowClear
            placeholder="Filter by role"
            style={{ width: 160 }}
            value={roleFilter || undefined}
            onChange={(val) => setRoleFilter(val || '')}
            options={[
              { label: 'Tenant', value: 'tenant' },
              { label: 'Owner', value: 'owner' },
              { label: 'Admin', value: 'admin' },
            ]}
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : (
          <Table
            rowKey="_id"
            dataSource={users}
            columns={columns}
            scroll={{ x: 800 }}
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>
    </div>
  );
}
