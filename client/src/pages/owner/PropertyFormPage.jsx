import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { App, Button, Card, Form, Input, InputNumber, Select, Spin, Upload } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { resolveImageUrl } from '../../utils/formatters';

const COMMON_AMENITIES = [
  'Lift',
  'Covered Parking',
  '24x7 Security',
  'Power Backup',
  'Gym',
  'Swimming Pool',
  'Modular Kitchen',
  'Air Conditioning',
  'Wi-Fi Ready',
  'CCTV',
  'Clubhouse',
  'Garden',
];

export default function PropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { message } = App.useApp();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  useEffect(() => {
    if (!isEdit) {
      form.setFieldsValue({
        category: 'Residential',
        listingType: 'Rental',
        bhk: '2BHK',
        furnishingStatus: 'Semi-Furnished',
        availabilityStatus: 'Available',
        securityDeposit: 0,
        maintenanceCharges: 0,
        contactInfo: {
          name: user?.name || '',
          phone: user?.phone || '',
          email: user?.email || '',
        },
      });
      return;
    }

    const loadProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        const p = data.property;
        form.setFieldsValue({
          title: p.title,
          description: p.description,
          category: p.category,
          listingType: p.listingType,
          bhk: p.bhk,
          furnishingStatus: p.furnishingStatus,
          carpetArea: p.carpetArea,
          rentAmount: p.rentAmount,
          securityDeposit: p.securityDeposit,
          maintenanceCharges: p.maintenanceCharges,
          availabilityStatus: p.availabilityStatus,
          address: p.address,
          contactInfo: p.contactInfo,
          amenities: p.amenities || [],
        });
        setImages(p.images || []);
      } catch (err) {
        message.error(err.response?.data?.message || 'Failed to load property');
        navigate('/owner/properties');
      } finally {
        setLoading(false);
      }
    };
    loadProperty();
  }, [id, isEdit, form, navigate, message, user]);

  const handleImageUpload = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('images', file);
      const { data } = await api.post('/properties/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImages((prev) => [...prev, ...(data.urls || [])]);
      onSuccess?.(data);
      message.success('Image uploaded');
    } catch (err) {
      onError?.(err);
      message.error(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        images,
      };
      if (isEdit) {
        await api.put(`/properties/${id}`, payload);
        message.success('Property updated successfully');
      } else {
        const { data } = await api.post('/properties', payload);
        message.success(data.message || 'Property listing created');
      }
      navigate('/owner/properties');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save property');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Property Listing' : 'Create New Property Listing'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Provide complete property details, pricing, address, amenities, and images
          </p>
        </div>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/owner/properties')}>
          Back
        </Button>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-xs">
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="title"
            label="Property Title"
            rules={[{ required: true, message: 'Title is required' }]}
          >
            <Input size="large" placeholder="e.g., Sunlit 2BHK Apartment near Indiranagar Metro" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Description is required' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Describe layout, surroundings, natural light, transport access..."
            />
          </Form.Item>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Form.Item name="category" label="Category" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Residential', value: 'Residential' },
                  { label: 'Commercial', value: 'Commercial' },
                  { label: 'Land/Plot', value: 'Land/Plot' },
                ]}
              />
            </Form.Item>

            <Form.Item name="listingType" label="Listing Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Rental', value: 'Rental' },
                  { label: 'Sale', value: 'Sale' },
                ]}
              />
            </Form.Item>

            <Form.Item name="bhk" label="BHK Configuration">
              <Select
                options={[
                  { label: '1BHK', value: '1BHK' },
                  { label: '2BHK', value: '2BHK' },
                  { label: '3BHK', value: '3BHK' },
                  { label: '4BHK+', value: '4BHK+' },
                  { label: 'N/A', value: 'N/A' },
                ]}
              />
            </Form.Item>

            <Form.Item name="furnishingStatus" label="Furnishing Status">
              <Select
                options={[
                  { label: 'Unfurnished', value: 'Unfurnished' },
                  { label: 'Semi-Furnished', value: 'Semi-Furnished' },
                  { label: 'Fully Furnished', value: 'Fully Furnished' },
                ]}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Form.Item
              name="carpetArea"
              label="Carpet Area (sq.ft)"
              rules={[{ required: true, message: 'Carpet area is required' }]}
            >
              <InputNumber min={50} className="w-full" />
            </Form.Item>

            <Form.Item
              name="rentAmount"
              label="Rent / Sale Price (₹)"
              rules={[{ required: true, message: 'Amount is required' }]}
            >
              <InputNumber min={0} className="w-full" />
            </Form.Item>

            <Form.Item name="securityDeposit" label="Security Deposit (₹)">
              <InputNumber min={0} className="w-full" />
            </Form.Item>

            <Form.Item name="maintenanceCharges" label="Maintenance / mo (₹)">
              <InputNumber min={0} className="w-full" />
            </Form.Item>
          </div>

          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">Full Property Address</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Form.Item name={['address', 'street']} label="Street / Building" className="mb-2">
                <Input placeholder="e.g., 12th Main, HAL 2nd Stage" />
              </Form.Item>
              <Form.Item
                name={['address', 'locality']}
                label="Locality"
                rules={[{ required: true, message: 'Locality is required' }]}
                className="mb-2"
              >
                <Input placeholder="e.g., Indiranagar" />
              </Form.Item>
              <Form.Item
                name={['address', 'city']}
                label="City"
                rules={[{ required: true, message: 'City is required' }]}
                className="mb-2"
              >
                <Input placeholder="e.g., Bengaluru" />
              </Form.Item>
              <div className="grid grid-cols-2 gap-3">
                <Form.Item
                  name={['address', 'state']}
                  label="State"
                  rules={[{ required: true, message: 'State is required' }]}
                  className="mb-2"
                >
                  <Input placeholder="Karnataka" />
                </Form.Item>
                <Form.Item name={['address', 'pincode']} label="Pincode" className="mb-2">
                  <Input placeholder="560038" />
                </Form.Item>
              </div>
            </div>
          </div>

          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">Contact Information</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Form.Item
                name={['contactInfo', 'name']}
                label="Contact Name"
                rules={[{ required: true, message: 'Contact name required' }]}
                className="mb-1"
              >
                <Input />
              </Form.Item>
              <Form.Item
                name={['contactInfo', 'phone']}
                label="Contact Phone"
                rules={[{ required: true, message: 'Contact phone required' }]}
                className="mb-1"
              >
                <Input />
              </Form.Item>
              <Form.Item name={['contactInfo', 'email']} label="Contact Email" className="mb-1">
                <Input />
              </Form.Item>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Form.Item name="amenities" label="Amenities">
              <Select
                mode="tags"
                placeholder="Select or type custom amenities"
                options={COMMON_AMENITIES.map((a) => ({ label: a, value: a }))}
              />
            </Form.Item>

            <Form.Item name="availabilityStatus" label="Availability Status">
              <Select
                options={[
                  { label: 'Available', value: 'Available' },
                  { label: 'Rented', value: 'Rented' },
                  { label: 'Sold', value: 'Sold' },
                  { label: 'Unavailable', value: 'Unavailable' },
                ]}
              />
            </Form.Item>
          </div>

          {/* Multiple Images */}
          <div className="mb-6 space-y-3 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">Property Images</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Upload
                accept="image/*"
                multiple
                showUploadList={false}
                customRequest={handleImageUpload}
              >
                <Button icon={<UploadOutlined />} loading={uploading}>
                  Upload Image Files
                </Button>
              </Upload>

              <div className="flex flex-1 items-center gap-2 min-w-[240px]">
                <Input
                  placeholder="Or paste image URL (https://...)"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onPressEnter={(e) => {
                    e.preventDefault();
                    handleAddImageUrl();
                  }}
                />
                <Button icon={<PlusOutlined />} onClick={handleAddImageUrl}>
                  Add URL
                </Button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Upload ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <Button
                      danger
                      size="small"
                      shape="circle"
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1.5 right-1.5"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button onClick={() => navigate('/owner/properties')}>Cancel</Button>
            <Button type="primary" size="large" htmlType="submit" loading={saving}>
              {isEdit ? 'Save Changes' : 'Publish Listing'}
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
