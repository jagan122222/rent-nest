import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Spin,
  Statistic,
  Tag,
} from 'antd';
import {
  AppstoreOutlined,
  CalendarOutlined,
  EyeOutlined,
  MessageOutlined,
  PlusCircleOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { STATUS_COLORS } from '../../utils/formatters';

export default function OwnerDashboardPage() {
  const { refreshUser } = useAuth();
  const { message } = App.useApp();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [verification, setVerification] = useState({ status: 'unsubmitted' });
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/owner/dashboard');
      setStats(data.stats || {});
      setVerification(data.ownerVerification || { status: 'unsubmitted' });
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to load owner dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const openVerifyModal = () => {
    form.setFieldsValue({
      idType: verification.idType || 'PAN',
      idNumber: verification.idNumber || '',
      businessName: verification.businessName || '',
      address: verification.address || '',
      documentUrl: verification.documentUrl || '',
    });
    setVerifyModalOpen(true);
  };

  const handleSubmitVerification = async (values) => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/owner/verification', values);
      setVerification(data.ownerVerification);
      await refreshUser();
      message.success(data.message || 'Verification details submitted');
      setVerifyModalOpen(false);
    } catch (err) {
      message.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  const vStatus = verification.status || 'unsubmitted';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Owner Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage verification, property listings, tenant enquiries, and visit schedules
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/owner/properties/new">
            <Button type="primary" icon={<PlusCircleOutlined />}>
              Add Property
            </Button>
          </Link>
          <Link to="/owner/leads">
            <Button icon={<CalendarOutlined />}>Leads &amp; Visits</Button>
          </Link>
        </div>
      </div>

      {/* Verification Status Banner */}
      {vStatus === 'approved' ? (
        <Alert
          type="success"
          showIcon
          icon={<SafetyCertificateOutlined />}
          message="Verified Property Owner"
          description={
            verification.notes
              ? `Admin Note: ${verification.notes}`
              : 'Your owner profile is verified. Approved listings go live publicly.'
          }
        />
      ) : vStatus === 'pending' ? (
        <Alert
          type="warning"
          showIcon
          message="Owner Verification Pending Admin Review"
          description="Your KYC details are under review. You can draft property listings now, and they will go live once both your owner account and listings are approved."
          action={
            <Button size="small" onClick={openVerifyModal}>
              Update Details
            </Button>
          }
        />
      ) : (
        <Alert
          type={vStatus === 'rejected' ? 'error' : 'info'}
          showIcon
          message={
            vStatus === 'rejected'
              ? 'Owner Verification Rejected — Action Required'
              : 'Complete Owner Verification to Publish Listings'
          }
          description={
            vStatus === 'rejected' && verification.notes
              ? `Admin Notes: ${verification.notes}`
              : 'Submit your government ID and address details for administrator approval.'
          }
          action={
            <Button type="primary" size="small" onClick={openVerifyModal}>
              Submit Verification
            </Button>
          }
        />
      )}

      {/* KPI Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Total Listings"
              value={stats.totalProperties || 0}
              prefix={<AppstoreOutlined className="text-indigo-600" />}
            />
            <div className="mt-2 flex gap-2 text-xs">
              <Tag color="green">{stats.approvedProperties || 0} Approved</Tag>
              <Tag color="gold">{stats.pendingProperties || 0} Pending</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Available Properties"
              value={stats.availableProperties || 0}
              prefix={<SafetyCertificateOutlined className="text-emerald-600" />}
            />
            <div className="mt-2 text-xs text-slate-500">
              <EyeOutlined className="mr-1" />
              {stats.totalViews || 0} total property views
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Tenant Enquiries"
              value={stats.totalEnquiries || 0}
              prefix={<MessageOutlined className="text-blue-600" />}
            />
            <div className="mt-2 flex gap-2 text-xs">
              <Tag color="cyan">{stats.openEnquiries || 0} Open</Tag>
              <Tag color="red">{stats.unreadMessages || 0} Unread Msgs</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Visit Bookings"
              value={stats.totalBookings || 0}
              prefix={<CalendarOutlined className="text-amber-600" />}
            />
            <div className="mt-2 flex gap-2 text-xs">
              <Tag color="gold">{stats.pendingBookings || 0} Pending</Tag>
              <Tag color="green">{stats.approvedBookings || 0} Approved</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Profile Verification Summary Card */}
      <Card
        title="Owner Verification Profile"
        className="rounded-2xl border-slate-200 shadow-xs"
        extra={
          <Tag color={STATUS_COLORS[vStatus] || 'default'} className="capitalize">
            {vStatus}
          </Tag>
        }
      >
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-slate-400">ID Type</div>
            <div className="font-medium text-slate-900">{verification.idType || 'Not submitted'}</div>
          </div>
          <div>
            <div className="text-slate-400">ID Number</div>
            <div className="font-medium text-slate-900">{verification.idNumber || '—'}</div>
          </div>
          <div>
            <div className="text-slate-400">Business / Agency</div>
            <div className="font-medium text-slate-900">{verification.businessName || 'Individual Owner'}</div>
          </div>
          <div>
            <div className="text-slate-400">Address</div>
            <div className="font-medium text-slate-900">{verification.address || '—'}</div>
          </div>
        </div>
        {vStatus !== 'approved' && (
          <div className="mt-4">
            <Button onClick={openVerifyModal}>
              {vStatus === 'unsubmitted' ? 'Submit KYC Verification' : 'Edit Verification Details'}
            </Button>
          </div>
        )}
      </Card>

      {/* Verification Modal */}
      <Modal
        title="Submit Owner Verification Details"
        open={verifyModalOpen}
        onCancel={() => setVerifyModalOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitVerification}>
          <Form.Item
            name="idType"
            label="Government ID Type"
            rules={[{ required: true, message: 'Select an ID type' }]}
          >
            <Select
              options={[
                { label: 'PAN Card', value: 'PAN' },
                { label: 'Aadhaar Card', value: 'Aadhaar' },
                { label: 'Passport', value: 'Passport' },
                { label: 'Driving License', value: 'Driving License' },
                { label: 'Business Registration', value: 'Business Registration' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="idNumber"
            label="ID / Registration Number"
            rules={[{ required: true, message: 'ID number is required' }]}
          >
            <Input placeholder="Enter ID number" />
          </Form.Item>
          <Form.Item name="businessName" label="Business / Agency Name (Optional)">
            <Input placeholder="e.g., Sharma Urban Estates" />
          </Form.Item>
          <Form.Item
            name="address"
            label="Registered Address"
            rules={[{ required: true, message: 'Address is required' }]}
          >
            <Input.TextArea rows={2} placeholder="Street, locality, city" />
          </Form.Item>
          <Form.Item name="documentUrl" label="Supporting Document URL (Optional)">
            <Input placeholder="https://..." />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setVerifyModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Submit for Approval
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
