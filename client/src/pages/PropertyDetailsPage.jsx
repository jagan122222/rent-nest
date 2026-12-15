import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  App,
  Button,
  Carousel,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Select,
  Spin,
  Tag,
} from 'antd';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  HeartFilled,
  HeartOutlined,
  MailOutlined,
  MessageOutlined,
  PhoneOutlined,
  SafetyCertificateFilled,
  UserOutlined,
} from '@ant-design/icons';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, resolveImageUrl, STATUS_COLORS } from '../utils/formatters';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const { message } = App.useApp();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const [enquiryForm] = Form.useForm();
  const [bookingForm] = Form.useForm();

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/properties/${id}`);
        setProperty(data.property);
      } catch (err) {
        message.error(err.response?.data?.message || 'Property could not be loaded');
        navigate('/properties');
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id, navigate, message]);

  const isSaved = wishlistIds.includes(String(id));
  const isOwnerSelf = user && property?.owner && String(user._id) === String(property.owner._id);

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      message.info('Please sign in to save properties to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const saved = await toggleWishlist(property._id);
      message.success(saved ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update wishlist');
    }
  };

  const openEnquiryModal = () => {
    if (!isAuthenticated) {
      message.info('Please sign in as a tenant to send an enquiry.');
      navigate('/login');
      return;
    }
    if (user.role !== 'tenant') {
      message.warning('Only tenant accounts can submit rental enquiries.');
      return;
    }
    enquiryForm.setFieldsValue({
      subject: `Enquiry regarding ${property.title}`,
      initialMessage: `Hi ${property.owner?.name || 'there'}, I am interested in "${property.title}" in ${property.address?.locality}. Is it still available for viewing?`,
    });
    setEnquiryModalOpen(true);
  };

  const openBookingModal = () => {
    if (!isAuthenticated) {
      message.info('Please sign in as a tenant to schedule a visit.');
      navigate('/login');
      return;
    }
    if (user.role !== 'tenant') {
      message.warning('Only tenant accounts can schedule property visits.');
      return;
    }
    bookingForm.setFieldsValue({
      contactName: user.name,
      contactPhone: user.phone || '',
      contactEmail: user.email,
      visitTimeSlot: '11:00 AM - 12:30 PM',
    });
    setBookingModalOpen(true);
  };

  const handleSubmitEnquiry = async (values) => {
    setSubmittingEnquiry(true);
    try {
      const { data } = await api.post('/enquiries', {
        propertyId: property._id,
        subject: values.subject,
        initialMessage: values.initialMessage,
      });
      message.success('Enquiry sent! Opening real-time chat...');
      setEnquiryModalOpen(false);
      navigate(`/messages?enquiryId=${data.enquiry._id}`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to submit enquiry');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const handleSubmitBooking = async (values) => {
    setSubmittingBooking(true);
    try {
      await api.post('/bookings', {
        propertyId: property._id,
        contactName: values.contactName,
        contactPhone: values.contactPhone,
        contactEmail: values.contactEmail,
        visitDate: values.visitDate.toISOString(),
        visitTimeSlot: values.visitTimeSlot,
        preferredMoveInDate: values.preferredMoveInDate
          ? values.preferredMoveInDate.toISOString()
          : undefined,
        notes: values.notes,
      });
      message.success('Property visit request submitted!');
      setBookingModalOpen(false);
      bookingForm.resetFields();
      navigate('/tenant/bookings');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to schedule visit');
    } finally {
      setSubmittingBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!property) return null;

  const images = property.images?.length > 0 ? property.images : [null];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          Back to Listings
        </Button>
        <div className="flex items-center gap-2">
          <Button
            icon={isSaved ? <HeartFilled className="text-rose-500" /> : <HeartOutlined />}
            onClick={handleToggleWishlist}
          >
            {isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Gallery & Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <Carousel autoplay arrows>
              {images.map((img, idx) => (
                <div key={idx} className="aspect-[16/9] w-full bg-slate-100">
                  <img
                    src={resolveImageUrl(img)}
                    alt={`${property.title} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </Carousel>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Tag color="indigo">{property.listingType}</Tag>
              <Tag color="blue">{property.category}</Tag>
              {property.bhk && property.bhk !== 'N/A' && <Tag color="geekblue">{property.bhk}</Tag>}
              <Tag color={STATUS_COLORS[property.availabilityStatus] || 'default'}>
                {property.availabilityStatus}
              </Tag>
              {property.owner?.ownerVerification?.status === 'approved' && (
                <Tag color="green" icon={<SafetyCertificateFilled />}>
                  Verified Owner
                </Tag>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              {property.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
              <EnvironmentOutlined className="text-indigo-600" />
              {[
                property.address?.street,
                property.address?.locality,
                property.address?.city,
                property.address?.state,
                property.address?.pincode,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>

            <div className="mt-6">
              <h2 className="text-lg font-semibold text-slate-900">Property Overview</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {property.description}
              </p>
            </div>

            <div className="mt-6">
              <Descriptions
                bordered
                column={{ xs: 1, sm: 2 }}
                size="middle"
                title="Key Specifications"
              >
                <Descriptions.Item label={property.listingType === 'Rental' ? 'Monthly Rent' : 'Sale Price'}>
                  <span className="font-bold text-indigo-700">
                    {formatCurrency(property.rentAmount)}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Security Deposit">
                  {formatCurrency(property.securityDeposit)}
                </Descriptions.Item>
                <Descriptions.Item label="Maintenance Charges">
                  {formatCurrency(property.maintenanceCharges)} / month
                </Descriptions.Item>
                <Descriptions.Item label="Carpet Area">
                  {property.carpetArea} sq.ft
                </Descriptions.Item>
                <Descriptions.Item label="Furnishing Status">
                  {property.furnishingStatus}
                </Descriptions.Item>
                <Descriptions.Item label="Configuration">{property.bhk}</Descriptions.Item>
              </Descriptions>
            </div>

            <div className="mt-6">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Amenities</h2>
              {property.amenities?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <Tag key={amenity} className="rounded-lg px-3 py-1 text-sm">
                      {amenity}
                    </Tag>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No specific amenities listed.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Pricing, Owner Contact, CTAs */}
        <div className="space-y-6">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {property.listingType === 'Rental' ? 'Monthly Rent' : 'Asking Price'}
              </div>
              <div className="mt-1 text-3xl font-extrabold text-indigo-700">
                {formatCurrency(property.rentAmount)}
                {property.listingType === 'Rental' && (
                  <span className="text-sm font-normal text-slate-500"> / mo</span>
                )}
              </div>

              <div className="mt-4 space-y-2 border-y border-slate-100 py-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Security Deposit</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(property.securityDeposit)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Maintenance</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(property.maintenanceCharges)}/mo
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Availability</span>
                  <Tag color={STATUS_COLORS[property.availabilityStatus] || 'default'} className="m-0">
                    {property.availabilityStatus}
                  </Tag>
                </div>
              </div>

              {!isOwnerSelf && (
                <div className="mt-5 space-y-3">
                  <Button
                    type="primary"
                    size="large"
                    block
                    icon={<CalendarOutlined />}
                    onClick={openBookingModal}
                    disabled={property.availabilityStatus !== 'Available'}
                  >
                    Schedule a Visit
                  </Button>
                  <Button
                    size="large"
                    block
                    icon={<MessageOutlined />}
                    onClick={openEnquiryModal}
                  >
                    Send Enquiry &amp; Chat
                  </Button>
                </div>
              )}
            </div>

            {/* Owner Contact Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Owner Contact</h3>
                {property.owner?.ownerVerification?.status === 'approved' && (
                  <Tag color="green" icon={<SafetyCertificateFilled />}>
                    Verified
                  </Tag>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <UserOutlined className="text-indigo-600" />
                  <span className="font-medium text-slate-900">
                    {property.contactInfo?.name || property.owner?.name}
                  </span>
                </div>
                {property.owner?.ownerVerification?.businessName && (
                  <div className="text-xs text-slate-500">
                    Agency: {property.owner.ownerVerification.businessName}
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <PhoneOutlined className="text-indigo-600" />
                  <span>{property.contactInfo?.phone || property.owner?.phone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MailOutlined className="text-indigo-600" />
                  <span>{property.contactInfo?.email || property.owner?.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <Modal
        title="Send Rental Enquiry & Start Live Chat"
        open={enquiryModalOpen}
        onCancel={() => setEnquiryModalOpen(false)}
        footer={null}
      >
        <Form form={enquiryForm} layout="vertical" onFinish={handleSubmitEnquiry}>
          <Form.Item
            name="subject"
            label="Subject"
            rules={[{ required: true, message: 'Please enter a subject' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="initialMessage"
            label="Message to Property Owner"
            rules={[{ required: true, message: 'Please write your enquiry message' }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setEnquiryModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submittingEnquiry}>
              Send Enquiry
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Visit Booking Modal */}
      <Modal
        title="Schedule Property Visit"
        open={bookingModalOpen}
        onCancel={() => setBookingModalOpen(false)}
        footer={null}
      >
        <Form form={bookingForm} layout="vertical" onFinish={handleSubmitBooking}>
          <Form.Item
            name="contactName"
            label="Your Name"
            rules={[{ required: true, message: 'Contact name is required' }]}
          >
            <Input />
          </Form.Item>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Form.Item
              name="contactPhone"
              label="Phone Number"
              rules={[{ required: true, message: 'Phone number is required' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="contactEmail"
              label="Email Address"
              rules={[{ required: true, type: 'email', message: 'Valid email is required' }]}
            >
              <Input />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Form.Item
              name="visitDate"
              label="Preferred Visit Date"
              rules={[{ required: true, message: 'Please select a visit date' }]}
            >
              <DatePicker className="w-full" />
            </Form.Item>
            <Form.Item name="visitTimeSlot" label="Time Slot">
              <Select
                options={[
                  { label: '09:30 AM - 11:00 AM', value: '09:30 AM - 11:00 AM' },
                  { label: '11:00 AM - 12:30 PM', value: '11:00 AM - 12:30 PM' },
                  { label: '02:00 PM - 04:00 PM', value: '02:00 PM - 04:00 PM' },
                  { label: '04:00 PM - 06:00 PM', value: '04:00 PM - 06:00 PM' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item name="preferredMoveInDate" label="Preferred Move-in Date (Optional)">
            <DatePicker className="w-full" />
          </Form.Item>
          <Form.Item name="notes" label="Notes for Owner (Optional)">
            <Input.TextArea rows={3} placeholder="Any questions or specific requirements..." />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setBookingModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submittingBooking}>
              Confirm Visit Request
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
