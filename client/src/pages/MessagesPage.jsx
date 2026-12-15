import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Empty, Spin, Tag } from 'antd';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import ChatWindow from '../components/chat/ChatWindow';
import { formatTime, resolveImageUrl, STATUS_COLORS } from '../utils/formatters';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(() => searchParams.get('enquiryId') || '');

  const fetchEnquiries = useCallback(async () => {
    try {
      const { data } = await api.get('/enquiries');
      const list = data.enquiries || [];
      setEnquiries(list);
      setSelectedId((prev) => {
        if (prev && list.some((e) => e._id === prev)) return prev;
        return list[0]?._id || '';
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  useEffect(() => {
    if (!socket) return;
    const handleRefresh = () => {
      fetchEnquiries();
    };
    socket.on('unread:update', handleRefresh);
    socket.on('enquiry:new', handleRefresh);
    socket.on('enquiry:status', handleRefresh);
    return () => {
      socket.off('unread:update', handleRefresh);
      socket.off('enquiry:new', handleRefresh);
      socket.off('enquiry:status', handleRefresh);
    };
  }, [socket, fetchEnquiries]);

  const handleSelect = (id) => {
    setSelectedId(id);
    setSearchParams({ enquiryId: id }, { replace: true });
  };

  const selectedEnquiry = enquiries.find((e) => e._id === selectedId) || null;

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
          <p className="text-sm text-slate-500">
            Real-time communication tied to property enquiries
          </p>
        </div>
        <Tag color={connected ? 'green' : 'gold'}>
          {connected ? 'Live Socket.IO Connected' : 'Connecting...'}
        </Tag>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" />
        </div>
      ) : enquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16">
          <Empty description="No enquiry conversations yet" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Thread List */}
          <div className="custom-scrollbar max-h-[600px] space-y-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 lg:col-span-4">
            {enquiries.map((item) => {
              const isSelected = item._id === selectedId;
              const unread =
                user?.role === 'owner' ? item.unreadCountOwner : item.unreadCountTenant;
              const other = user?.role === 'owner' ? item.tenant : item.owner;

              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleSelect(item._id)}
                  className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                    isSelected
                      ? 'border border-indigo-200 bg-indigo-50/70'
                      : 'border border-transparent hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={resolveImageUrl(item.property?.images?.[0])}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {other?.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatTime(item.lastMessageAt)}
                      </span>
                    </div>
                    <div className="truncate text-xs font-medium text-indigo-700">
                      {item.property?.title}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-slate-500">
                        {item.lastMessage || item.initialMessage}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Tag color={STATUS_COLORS[item.status] || 'default'} className="m-0 text-[10px]">
                          {item.status}
                        </Tag>
                        {unread > 0 && <Badge count={unread} size="small" />}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Chat Window */}
          <div className="lg:col-span-8">
            <ChatWindow enquiry={selectedEnquiry} onEnquiryUpdated={fetchEnquiries} />
          </div>
        </div>
      )}
    </div>
  );
}
