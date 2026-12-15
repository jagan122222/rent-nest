import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Empty, Spin, Table, Tag } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { formatDate, STATUS_COLORS } from '../../utils/formatters';

export default function TenantEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/enquiries')
      .then(({ data }) => setEnquiries(data.enquiries || []))
      .finally(() => setLoading(false));
  }, []);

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
      title: 'Owner',
      key: 'owner',
      render: (_, record) => (
        <div>
          <div className="font-medium text-slate-800">{record.owner?.name}</div>
          <div className="text-xs text-slate-500">{record.owner?.phone}</div>
        </div>
      ),
    },
    {
      title: 'Latest Message',
      dataIndex: 'lastMessage',
      key: 'lastMessage',
      render: (val) => <span className="line-clamp-2 max-w-xs text-sm text-slate-600">{val}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={STATUS_COLORS[status] || 'default'}>{status}</Tag>,
    },
    {
      title: 'Updated',
      dataIndex: 'lastMessageAt',
      key: 'lastMessageAt',
      render: (val) => formatDate(val),
    },
    {
      title: 'Chat',
      key: 'chat',
      render: (_, record) => (
        <Link to={`/messages?enquiryId=${record._id}`}>
          <Badge count={record.unreadCountTenant || 0} size="small">
            <Button type="primary" ghost icon={<MessageOutlined />} size="small">
              Open Chat
            </Button>
          </Badge>
        </Link>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Rental Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your enquiries and continue conversations with property owners
          </p>
        </div>
        <Link to="/messages">
          <Button type="primary" icon={<MessageOutlined />}>
            Open Messages Inbox
          </Button>
        </Link>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        {loading ? (
          <div className="flex justify-center py-14">
            <Spin size="large" />
          </div>
        ) : enquiries.length === 0 ? (
          <Empty description="You haven't submitted any enquiries yet">
            <Link to="/properties">
              <Button type="primary">Explore Properties</Button>
            </Link>
          </Empty>
        ) : (
          <Table
            rowKey="_id"
            dataSource={enquiries}
            columns={columns}
            scroll={{ x: 760 }}
            pagination={{ pageSize: 8 }}
          />
        )}
      </Card>
    </div>
  );
}
