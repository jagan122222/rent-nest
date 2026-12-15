import { useCallback, useEffect, useState } from 'react';
import { App, Button, Card, Input, Modal, Select, Spin, Table, Tabs, Tag } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { formatCurrency, formatDate, resolveImageUrl, STATUS_COLORS } from '../../utils/formatters';

export default function AdminVerificationsPage() {
  const { message } = App.useApp();

  const [owners, setOwners] = useState([]);
  const [properties, setProperties] = useState([]);
  const [ownerFilter, setOwnerFilter] = useState('');
  const [propFilter, setPropFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [reviewModal, setReviewModal] = useState({
    open: false,
    type: '', // 'owner' | 'property'
    item: null,
    decision: '', // 'approved' | 'rejected'
  });
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ownerRes, propRes] = await Promise.all([
        api.get('/admin/owners', { params: ownerFilter ? { status: ownerFilter } : {} }),
        api.get('/admin/properties', {
          params: propFilter ? { verificationStatus: propFilter } : {},
        }),
      ]);
      setOwners(ownerRes.data.owners || []);
      setProperties(propRes.data.properties || []);
    } finally {
      setLoading(false);
    }
  }, [ownerFilter, propFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openReview = (type, item, decision) => {
    setNotes(
      type === 'owner'
        ? item.ownerVerification?.notes || ''
        : item.verificationNotes || ''
    );
    setReviewModal({ open: true, type, item, decision });
  };

  const handleConfirmReview = async () => {
    setSubmitting(true);
    try {
      if (reviewModal.type === 'owner') {
        const { data } = await api.patch(`/admin/owners/${reviewModal.item._id}/verify`, {
          status: reviewModal.decision,
          notes,
        });
        setOwners((prev) =>
          prev.map((o) => (o._id === reviewModal.item._id ? data.owner : o))
        );
        message.success(`Owner verification ${reviewModal.decision}`);
      } else {
        const { data } = await api.patch(`/admin/properties/${reviewModal.item._id}/verify`, {
          verificationStatus: reviewModal.decision,
          verificationNotes: notes,
        });
        setProperties((prev) =>
          prev.map((p) => (p._id === reviewModal.item._id ? data.property : p))
        );
        message.success(`Property listing ${reviewModal.decision}`);
      }
      setReviewModal({ open: false, type: '', item: null, decision: '' });
    } catch (err) {
      message.error(err.response?.data?.message || 'Verification update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const ownerColumns = [
    {
      title: 'Owner',
      key: 'owner',
      render: (_, record) => (
        <div>
          <div className="font-semibold text-slate-900">{record.name}</div>
          <div className="text-xs text-slate-500">
            {record.email} • {record.phone}
          </div>
        </div>
      ),
    },
    {
      title: 'KYC Details',
      key: 'kyc',
      render: (_, record) => (
        <div className="text-xs text-slate-600">
          <div>
            <strong>{record.ownerVerification?.idType || '—'}:</strong>{' '}
            {record.ownerVerification?.idNumber || 'Not submitted'}
          </div>
          <div>Business: {record.ownerVerification?.businessName || 'Individual'}</div>
          <div>Address: {record.ownerVerification?.address || '—'}</div>
        </div>
      ),
    },
    {
      title: 'Submitted',
      key: 'submitted',
      render: (_, record) => formatDate(record.ownerVerification?.submittedAt),
    },
    {
      title: 'Status & Notes',
      key: 'status',
      render: (_, record) => (
        <div>
          <Tag
            color={STATUS_COLORS[record.ownerVerification?.status] || 'default'}
            className="capitalize"
          >
            {record.ownerVerification?.status || 'unsubmitted'}
          </Tag>
          {record.ownerVerification?.notes && (
            <div className="mt-1 max-w-xs text-xs text-slate-500">
              {record.ownerVerification.notes}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1.5">
          <Button
            size="small"
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => openReview('owner', record, 'approved')}
          >
            Approve
          </Button>
          <Button
            size="small"
            danger
            icon={<CloseOutlined />}
            onClick={() => openReview('owner', record, 'rejected')}
          >
            Reject
          </Button>
        </div>
      ),
    },
  ];

  const propertyColumns = [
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
          <div>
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
      title: 'Owner',
      key: 'owner',
      render: (_, record) => (
        <div className="text-xs">
          <div className="font-medium text-slate-800">{record.owner?.name}</div>
          <Tag
            color={STATUS_COLORS[record.owner?.ownerVerification?.status] || 'default'}
            className="mt-1 capitalize"
          >
            Owner: {record.owner?.ownerVerification?.status || 'unsubmitted'}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'rentAmount',
      key: 'rentAmount',
      render: (val) => <span className="font-semibold text-indigo-700">{formatCurrency(val)}</span>,
    },
    {
      title: 'Verification Status',
      key: 'verificationStatus',
      render: (_, record) => (
        <div>
          <Tag color={STATUS_COLORS[record.verificationStatus] || 'default'} className="capitalize">
            {record.verificationStatus}
          </Tag>
          {record.verificationNotes && (
            <div className="mt-1 max-w-xs text-xs text-slate-500">{record.verificationNotes}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1.5">
          <Button
            size="small"
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => openReview('property', record, 'approved')}
          >
            Approve
          </Button>
          <Button
            size="small"
            danger
            icon={<CloseOutlined />}
            onClick={() => openReview('property', record, 'rejected')}
          >
            Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Verification Workflows</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review Property Owner KYC applications and Property Listings with custom verification notes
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
                key: 'owners',
                label: `Owner Verifications (${owners.length})`,
                children: (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <Select
                        allowClear
                        placeholder="Filter by status"
                        style={{ width: 200 }}
                        value={ownerFilter || undefined}
                        onChange={(val) => setOwnerFilter(val || '')}
                        options={[
                          { label: 'Pending', value: 'pending' },
                          { label: 'Approved', value: 'approved' },
                          { label: 'Rejected', value: 'rejected' },
                          { label: 'Unsubmitted', value: 'unsubmitted' },
                        ]}
                      />
                    </div>
                    <Table
                      rowKey="_id"
                      dataSource={owners}
                      columns={ownerColumns}
                      scroll={{ x: 820 }}
                      pagination={{ pageSize: 8 }}
                    />
                  </div>
                ),
              },
              {
                key: 'properties',
                label: `Property Listings (${properties.length})`,
                children: (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <Select
                        allowClear
                        placeholder="Filter by verification status"
                        style={{ width: 220 }}
                        value={propFilter || undefined}
                        onChange={(val) => setPropFilter(val || '')}
                        options={[
                          { label: 'Pending', value: 'pending' },
                          { label: 'Approved', value: 'approved' },
                          { label: 'Rejected', value: 'rejected' },
                        ]}
                      />
                    </div>
                    <Table
                      rowKey="_id"
                      dataSource={properties}
                      columns={propertyColumns}
                      scroll={{ x: 860 }}
                      pagination={{ pageSize: 8 }}
                    />
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        title={`${reviewModal.decision === 'approved' ? 'Approve' : 'Reject'} ${
          reviewModal.type === 'owner' ? 'Property Owner' : 'Property Listing'
        }`}
        open={reviewModal.open}
        onCancel={() => setReviewModal({ open: false, type: '', item: null, decision: '' })}
        onOk={handleConfirmReview}
        confirmLoading={submitting}
        okText={`Confirm ${reviewModal.decision}`}
        okButtonProps={{ danger: reviewModal.decision === 'rejected' }}
      >
        <p className="mb-2 text-sm text-slate-600">
          Custom verification notes for{' '}
          <strong>
            {reviewModal.type === 'owner'
              ? reviewModal.item?.name
              : reviewModal.item?.title}
          </strong>
          :
        </p>
        <Input.TextArea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add verification comments or rejection reason..."
        />
      </Modal>
    </div>
  );
}
