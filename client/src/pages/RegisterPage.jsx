import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, App, Button, Card, Form, Input, Radio, Select } from 'antd';
import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [role, setRole] = useState('tenant');
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: values.role,
      };
      if (values.role === 'owner' && values.idType && values.idNumber) {
        payload.ownerVerification = {
          idType: values.idType,
          idNumber: values.idNumber,
          businessName: values.businessName,
          address: values.address,
        };
      }
      const user = await register(payload);
      message.success('Account created successfully!');
      navigate(user.role === 'owner' ? '/owner/dashboard' : '/properties', { replace: true });
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-lg rounded-2xl border-slate-200 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Create your RentNest Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Join as a Tenant to discover homes or as a Property Owner to list properties
          </p>
        </div>

        <Form
          layout="vertical"
          initialValues={{ role: 'tenant' }}
          onFinish={handleFinish}
          onValuesChange={(changed) => {
            if (changed.role) setRole(changed.role);
          }}
        >
          <Form.Item name="role" label="Account Type">
            <Radio.Group block optionType="button" buttonStyle="solid">
              <Radio.Button value="tenant">Tenant (Looking for Home)</Radio.Button>
              <Radio.Button value="owner">Property Owner (Listing)</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Full name is required' }]}
          >
            <Input size="large" prefix={<UserOutlined />} placeholder="Priya Sharma" />
          </Form.Item>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Form.Item
              name="email"
              label="Email Address"
              rules={[{ required: true, type: 'email', message: 'Valid email is required' }]}
            >
              <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" />
            </Form.Item>
            <Form.Item name="phone" label="Phone Number">
              <Input size="large" prefix={<PhoneOutlined />} placeholder="+91 98765 43210" />
            </Form.Item>
          </div>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, min: 6, message: 'Minimum 6 characters required' }]}
          >
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="Min 6 characters" />
          </Form.Item>

          {role === 'owner' && (
            <div className="mb-4 space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <Alert
                type="info"
                showIcon
                message="Owner Verification Required"
                description="Submit your KYC details now or later from the Owner Dashboard. Admin approval is required before listings go public."
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Form.Item name="idType" label="ID Proof Type" className="mb-1">
                  <Select
                    placeholder="Select ID Type"
                    options={[
                      { label: 'PAN Card', value: 'PAN' },
                      { label: 'Aadhaar', value: 'Aadhaar' },
                      { label: 'Passport', value: 'Passport' },
                      { label: 'Business Registration', value: 'Business Registration' },
                    ]}
                  />
                </Form.Item>
                <Form.Item name="idNumber" label="ID Number" className="mb-1">
                  <Input placeholder="e.g., ABCPS1234F" />
                </Form.Item>
              </div>
              <Form.Item name="businessName" label="Business / Estate Name (Optional)" className="mb-1">
                <Input placeholder="e.g., Sharma Urban Estates" />
              </Form.Item>
              <Form.Item name="address" label="Owner Address (Optional)" className="mb-0">
                <Input placeholder="Office or residential address" />
              </Form.Item>
            </div>
          )}

          <Button type="primary" size="large" htmlType="submit" block loading={submitting}>
            Create Account
          </Button>
        </Form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
