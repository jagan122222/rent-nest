import { useEffect, useRef, useState } from 'react';
import { App, Button, Empty, Input, Spin, Tag } from 'antd';
import { CheckOutlined, SendOutlined } from '@ant-design/icons';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { formatTime, STATUS_COLORS } from '../../utils/formatters';

export default function ChatWindow({ enquiry, onEnquiryUpdated }) {
  const { user } = useAuth();
  const { socket, refreshUnreadCount } = useSocket();
  const { message: antMsg } = App.useApp();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const enquiryId = enquiry?._id;
  const uid = String(user?._id || '');

  useEffect(() => {
    if (!enquiryId) return;

    let active = true;
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/messages/${enquiryId}`);
        if (active) {
          setMessages(data.messages || []);
          refreshUnreadCount();
          if (onEnquiryUpdated) onEnquiryUpdated();
        }
      } catch (err) {
        if (active) {
          antMsg.error(err.response?.data?.message || 'Failed to load chat messages');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchHistory();

    if (socket) {
      socket.emit('enquiry:join', { enquiryId });
      socket.emit('messages:markRead', { enquiryId });
    }

    return () => {
      active = false;
      if (socket) {
        socket.emit('typing:stop', { enquiryId });
        socket.emit('enquiry:leave', { enquiryId });
      }
    };
  }, [enquiryId, socket]);

  useEffect(() => {
    if (!socket || !enquiryId) return;

    const handleNewMessage = (payload) => {
      if (payload.enquiryId !== enquiryId) return;
      const incoming = payload.message;
      setMessages((prev) => {
        if (prev.some((m) => m._id === incoming._id)) return prev;
        return [...prev, incoming];
      });

      const senderId = String(incoming.sender?._id || incoming.sender);
      if (senderId !== uid) {
        socket.emit('messages:markRead', { enquiryId });
      }
      if (onEnquiryUpdated) onEnquiryUpdated();
    };

    const handleTypingUpdate = (payload) => {
      if (payload.enquiryId !== enquiryId || payload.userId === uid) return;
      setTypingUser(payload.isTyping ? payload.userName : null);
    };

    const handleMessagesRead = (payload) => {
      if (payload.enquiryId !== enquiryId) return;
      setMessages((prev) =>
        prev.map((m) => {
          const recipientId = String(m.recipient?._id || m.recipient);
          if (recipientId === payload.readBy && m.status !== 'read') {
            return { ...m, status: 'read', readAt: payload.readAt };
          }
          return m;
        })
      );
      if (onEnquiryUpdated) onEnquiryUpdated();
    };

    socket.on('message:new', handleNewMessage);
    socket.on('typing:update', handleTypingUpdate);
    socket.on('messages:read', handleMessagesRead);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('typing:update', handleTypingUpdate);
      socket.off('messages:read', handleMessagesRead);
    };
  }, [socket, enquiryId, uid, onEnquiryUpdated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (!socket || !enquiryId) return;

    socket.emit('typing:start', { enquiryId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { enquiryId });
    }, 1400);
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || !enquiryId) return;

    setSending(true);
    if (socket?.connected) {
      socket.emit('typing:stop', { enquiryId });
      socket.emit('message:send', { enquiryId, content: trimmed }, (ack) => {
        setSending(false);
        if (ack?.success) {
          setText('');
        } else {
          antMsg.error(ack?.message || 'Failed to send message');
        }
      });
    } else {
      try {
        const { data } = await api.post(`/messages/${enquiryId}`, { content: trimmed });
        setMessages((prev) => [...prev, data.message]);
        setText('');
        if (onEnquiryUpdated) onEnquiryUpdated();
      } catch (err) {
        antMsg.error(err.response?.data?.message || 'Failed to send message');
      } finally {
        setSending(false);
      }
    }
  };

  if (!enquiry) {
    return (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
        <Empty description="Select an enquiry thread to start chatting in real time" />
      </div>
    );
  }

  const otherParty = user?.role === 'owner' ? enquiry.tenant : enquiry.owner;

  return (
    <div className="flex h-[600px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-slate-900">
              {otherParty?.name || 'Conversation'}
            </h3>
            <Tag color={STATUS_COLORS[enquiry.status] || 'default'} className="m-0">
              {enquiry.status}
            </Tag>
          </div>
          <p className="truncate text-xs text-slate-500">
            {enquiry.property?.title} • {enquiry.property?.address?.locality},{' '}
            {enquiry.property?.address?.city}
          </p>
        </div>
        <div className="hidden text-right text-xs text-slate-500 sm:block">
          <div>{otherParty?.phone}</div>
          <div>{otherParty?.email}</div>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto bg-slate-50/40 p-4">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Spin />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <Empty description="No messages yet. Say hello!" />
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = String(msg.sender?._id || msg.sender) === uid;
            return (
              <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-2xs ${
                    isMine
                      ? 'rounded-br-sm bg-indigo-600 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1.5 text-[11px] ${
                      isMine ? 'text-indigo-100' : 'text-slate-400'
                    }`}
                  >
                    <span>{formatTime(msg.createdAt)}</span>
                    {isMine && (
                      <span className="inline-flex items-center gap-0.5 font-medium">
                        {msg.status === 'read' ? (
                          <span className="text-sky-200" title="Read">
                            <CheckOutlined />
                            <CheckOutlined className="-ml-1.5" /> Read
                          </span>
                        ) : msg.status === 'delivered' ? (
                          <span title="Delivered">
                            <CheckOutlined />
                            <CheckOutlined className="-ml-1.5" />
                          </span>
                        ) : (
                          <span title="Sent">
                            <CheckOutlined />
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {typingUser && (
          <div className="flex justify-start">
            <div className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs italic text-slate-500">
              {typingUser} is typing...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-200 bg-white p-3">
        <div className="flex items-center gap-2">
          <Input
            size="large"
            placeholder="Write a message..."
            value={text}
            onChange={handleInputChange}
            onPressEnter={(e) => {
              e.preventDefault();
              handleSend();
            }}
            disabled={enquiry.status === 'Closed'}
          />
          <Button
            type="primary"
            size="large"
            icon={<SendOutlined />}
            loading={sending}
            onClick={handleSend}
            disabled={!text.trim() || enquiry.status === 'Closed'}
          >
            Send
          </Button>
        </div>
        {enquiry.status === 'Closed' && (
          <p className="mt-1.5 text-xs text-slate-400">
            This enquiry has been closed by the property owner.
          </p>
        )}
      </div>
    </div>
  );
}
