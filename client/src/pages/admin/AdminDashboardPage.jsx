import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card, Col, Progress, Row, Spin, Statistic, Tag } from 'antd';
import {
  AppstoreOutlined,
  CalendarOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import api from '../../api/axios';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(({ data }) => setStats(data.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  const users = stats?.users || {};
  const properties = stats?.properties || {};
  const bookings = stats?.bookings || {};
  const enquiries = stats?.enquiries || {};

  const totalPending =
    (users.pendingOwnerVerifications || 0) + (properties.pendingProperties || 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Administrator Control Center</h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform-wide analytics powered by MongoDB Aggregation pipelines
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/verifications">
            <Button type="primary" icon={<SafetyCertificateOutlined />}>
              Review Verifications ({totalPending})
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button icon={<TeamOutlined />}>Manage Users</Button>
          </Link>
          <Link to="/admin/records">
            <Button icon={<AppstoreOutlined />}>All Records</Button>
          </Link>
        </div>
      </div>

      {totalPending > 0 && (
        <Alert
          type="warning"
          showIcon
          message={`${totalPending} pending verification item(s) need administrator review`}
          description={`${users.pendingOwnerVerifications || 0} owner KYC request(s) and ${properties.pendingProperties || 0} property listing(s) awaiting approval.`}
          action={
            <Link to="/admin/verifications">
              <Button size="small" type="primary">
                Review Now
              </Button>
            </Link>
          }
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Total Users"
              value={users.totalUsers || 0}
              prefix={<TeamOutlined className="text-indigo-600" />}
            />
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              <Tag color="blue">{users.tenants || 0} Tenants</Tag>
              <Tag color="purple">{users.owners || 0} Owners</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Verified Owners"
              value={users.verifiedOwners || 0}
              prefix={<SafetyCertificateOutlined className="text-emerald-600" />}
            />
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              <Tag color="gold">{users.pendingOwnerVerifications || 0} Pending Review</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Active Public Listings"
              value={properties.activeListings || 0}
              prefix={<HomeOutlined className="text-cyan-600" />}
            />
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              <Tag color="green">{properties.approvedProperties || 0} Approved</Tag>
              <Tag color="gold">{properties.pendingProperties || 0} Pending</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-2xl border-slate-200 shadow-xs">
            <Statistic
              title="Total Visit Bookings"
              value={bookings.totalBookings || 0}
              prefix={<CalendarOutlined className="text-amber-600" />}
            />
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              <Tag color="gold">{bookings.pendingBookings || 0} Pending</Tag>
              <Tag color="green">{bookings.approvedBookings || 0} Approved</Tag>
              <Tag color="cyan">{enquiries.totalEnquiries || 0} Enquiries</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Properties by Category" className="rounded-2xl border-slate-200 shadow-xs">
            <div className="space-y-3">
              {(properties.byCategory || []).map((cat) => {
                const pct = properties.totalProperties
                  ? Math.round((cat.count / properties.totalProperties) * 100)
                  : 0;
                return (
                  <div key={cat._id || 'Other'}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{cat._id || 'Other'}</span>
                      <span className="text-slate-500">{cat.count} listings</span>
                    </div>
                    <Progress percent={pct} size="small" strokeColor="#4f46e5" />
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Top Cities by Listings" className="rounded-2xl border-slate-200 shadow-xs">
            <div className="space-y-3">
              {(properties.byCity || []).map((city) => {
                const pct = properties.totalProperties
                  ? Math.round((city.count / properties.totalProperties) * 100)
                  : 0;
                return (
                  <div key={city._id || 'Unknown'}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{city._id || 'Unknown'}</span>
                      <span className="text-slate-500">{city.count} listings</span>
                    </div>
                    <Progress percent={pct} size="small" strokeColor="#059669" />
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
