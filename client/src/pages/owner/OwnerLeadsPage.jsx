import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  App,
  Badge,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Select,
  Spin,
  Table,
  Tabs,
  Tag,
} from 'antd';
import { CheckOutlined, CloseOutlined, MessageOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { formatDate, STATUS_COLORS } from '../../utils/formatters';

export default function OwnerLeadsPage() {
  const { message } = App.useApp();

  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [actionModal, setActionModal] = useState({ open: false, booking: null, status: '' });
  const [ownerNotes, setOwnerNotes] = useState('');
  const [updatingBooking, setUpdatingBooking] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enqRes, bookRes] = await Promise.all([api.get('/enquiries'), api.get('/bookings')]);
      setEnquiries(enqRes.data.enquiries || []);
      setBookings(bookRes.data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEnquiryStatus = async (enquiryId, status) => {
    try {
      await api.patch(`/enquiries/${enquiryId}/status`, { status });
      setEnquiries((prev) => prev.map((e) => (e._id === enquiryId ? { ...e, status } : e)));
      message.success(`Enquiry marked as ${status}`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update enquiry');
    }
  };

  const openBookingAction = (booking, status) => {
    setOwnerNotes(booking.ownerNotes || '');
    setActionModal({ open: true, booking, status });
  };

  const handleConfirmBookingAction = async () => {
    if (!actionModal.booking) return;
    setUpdatingBooking(true);
    try {
      const { data } = await api.patch(`/bookings/${actionModal.booking._id}/status`, {
        status: actionModal.status,
        ownerNotes,
      });
      setBookings((prev) =>
        prev.map((b) => (b._id === actionModal.booking._id ? data.booking : b))
      );
      message.success(`Visit request ${actionModal.status.toLowerCase()}`);
      setActionModal({ open: false, booking: null, status: '' });
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update booking');
    } finally {
      setUpdatingBooking(false);
    }
  };

  const enquiryColumns = [
    {
      title: 'Tenant',
      key: 'tenant',
      render: (_, record) => (
        <div>
          <div className="font-semibold text-slate-900">{record.tenant?.name}</div>
          <div className="text-xs text-slate-500">
            {record.tenant?.phone} • {record.tenant?.email}
          </div>
        </div>
      ),
    },
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div className="max-w-xs">
          <div className="truncate font-medium text-indigo-700">{record.property?.title}</div>
          <div className="text-xs text-slate-500">{record.property?.address?.locality}</div>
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
      key: 'status',
      render: (_, record) => (
        <Select
          size="small"
          value={record.status}
          style={{ width: 130 }}
          onChange={(val) => handleEnquiryStatus(record._id, val)}
          options={[
            { label: 'Open', value: 'Open' },
            { label: 'In Progress', value: 'In Progress' },
            { label: 'Closed', value: 'Closed' },
          ]}
        />
      ),
    },
    {
      title: 'Chat',
      key: 'chat',
      render: (_, record) => (
        <Link to={`/messages?enquiryId=${record._id}`}>
          <Badge count={record.unreadCountOwner || 0} size="small">
            <Button type="primary" ghost size="small" icon={<MessageOutlined />}>
              Reply
            </Button>
          </Badge>
        </Link>
      ),
    },
  ];

  const bookingColumns = [
    {
      title: 'Tenant Contact',
      key: 'tenant',
      render: (_, record) => (
        <div>
          <div className="font-semibold text-slate-900">{record.contactName}</div>
          <div className="text-xs text-slate-500">
            {record.contactPhone} • {record.contactEmail}
          </div>
        </div>
      ),
    },
    {
      title: 'Property',
      key: 'property',
      render: (_, record) => (
        <div className="max-w-xs truncate font-medium text-indigo-700">
          {record.property?.title}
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
          {record.preferredMoveInDate && (
            <div className="text-xs text-slate-400">
              Move-in: {formatDate(record.preferredMoveInDate)}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      render: (val) => <span className="text-xs text-slate-600">{val || '—'}</span>,
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => (
        <div>
          <Tag color={STATUS_COLORS[record.status] || 'default'}>{record.status}</Tag>
          {record.ownerNotes && (
            <div className="mt-1 text-xs text-slate-500">{record.ownerNotes}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex flex-wrap gap-1.5">
          {record.status === 'Pending' && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => openBookingAction(record, 'Approved')}
              >
                Approve
              </Button>
              <Button
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={() => openBookingAction(record, 'Rejected')}
              >
                Reject
              </Button>
            </>
          )}
          {record.status === 'Approved' && (
            <Button size="small" onClick={() => openBookingAction(record, 'Completed')}>
              Mark Completed
            </Button>
          )}
          {!['Pending', 'Approved'].includes(record.status) && (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leads &amp; Property Visits</h1>
        <p className="mt-1 text-sm text-slate-500">
          Respond to tenant enquiries via live chat and manage scheduled property visits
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
                key: 'enquiries',
                label: `Tenant Enquiries (${enquiries.length})`,
                children:
                  enquiries.length === 0 ? (
                    <Empty description="No enquiries received yet" />
                  ) : (
                    <Table
                      rowKey="_id"
                      dataSource={enquiries}
                      columns={enquiryColumns}
                      scroll={{ x: 800 }}
                      pagination={{ pageSize: 8 }}
                    />
                  ),
              },
              {
                key: 'bookings',
                label: `Visit Bookings (${bookings.length})`,
                children:
                  bookings.length === 0 ? (
                    <Empty description="No visit requests received yet" />
                  ) : (
                    <Table
                      rowKey="_id"
                      dataSource={bookings}
                      columns={bookingColumns}
                      scroll={{ x: 860 }}
                      pagination={{ pageSize: 8 }}
                    />
                  ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        title={`${actionModal.status} Visit Request`}
        open={actionModal.open}
        onCancel={() => setActionModal({ open: false, booking: null, status: '' })}
        onOk={handleConfirmBookingAction}
        confirmLoading={updatingBooking}
        okText={`Confirm ${actionModal.status}`}
      >
        <p className="mb-3 text-sm text-slate-600">
          Add an optional note for {actionModal.booking?.contactName} regarding this visit:
        </p>
        <Input.TextArea
          rows={3}
          value={ownerNotes}
          onChange={(e) => setOwnerNotes(e.target.value)}
          placeholder="e.g., Security gate pass will be arranged at reception."
        />
      </Modal>
    </div>
  );
}
