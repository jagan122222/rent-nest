import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { App, Button, Card, Divider, Form, Input } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (role) => {
    const from = location.state?.from?.pathname;
    if (from && from !== '/login' && from !== '/register') return from;
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'owner') return '/owner/dashboard';
    return '/properties';
  };

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const loggedUser = await login(values);
      message.success(`Welcome back, ${loggedUser.name}!`);
      navigate(redirectByRole(loggedUser.role), { replace: true });
    } catch (err) {
      message.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (email) => {
    form.setFieldsValue({ email, password: 'Password123!' });
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border-slate-200 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Sign in to RentNest</h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your tenant wishlist, owner dashboard, or admin console
          </p>
        </div>

        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="email"
            label="Email Address"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
          >
            <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="••••••••" />
          </Form.Item>

          <Button type="primary" size="large" htmlType="submit" block loading={submitting}>
            Sign In
          </Button>
        </Form>

        <Divider className="text-xs text-slate-400">Quick Demo Fill</Divider>
        <div className="grid grid-cols-3 gap-2">
          <Button size="small" onClick={() => fillDemoAccount('tenant1@rentnest.com')}>
            Tenant
          </Button>
          <Button size="small" onClick={() => fillDemoAccount('owner1@rentnest.com')}>
            Owner
          </Button>
          <Button size="small" onClick={() => fillDemoAccount('admin@rentnest.com')}>
            Admin
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
            Create one
          </Link>
        </p>
      </Card>
    </div>
  );
}
