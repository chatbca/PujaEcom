import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  IconButton,
  Button,
  Avatar,
  Badge,
  Chip,
  InputAdornment,
  Divider,
  CircularProgress,
  Tabs,
  Tab,
  Tooltip,
} from '@mui/material';
import {
  Send as SendIcon,
  Search as SearchIcon,
  DoneAll as DoneAllIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonChecked as ActiveIcon,
  SupportAgent as SupportIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Refresh as RefreshIcon,
  Bolt as QuickReplyIcon,
} from '@mui/icons-material';
import { io } from 'socket.io-client';
import api from '../services/api';
import { CLAY } from '../theme/theme';

const SOCKET_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:5000';

const QUICK_REPLIES = [
  'Namaste! How may I assist your sacred puja preparation today?',
  'Your puja items have been hand-selected and are being packed with care.',
  'We offer fast doorstep delivery for traditional ritual ceremonies.',
  'Could you kindly provide your Order ID or phone number?',
  'Thank you for reaching out to Sacred Heritage support. Blessings!',
];

export default function LiveChat() {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      socket.emit('join_admin_support');
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('conversation_updated', ({ conversationId, lastMessage }) => {
      fetchConversations(false);
      // If the updated conversation is currently open, append message
      setSelectedConv((curr) => {
        if (curr && curr.id === conversationId && lastMessage) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === lastMessage.id)) return prev;
            return [...prev, lastMessage];
          });
        }
        return curr;
      });
    });

    socket.on('new_message', (message) => {
      setSelectedConv((curr) => {
        if (curr && curr.id === message.conversationId) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === message.id)) return prev;
            return [...prev, message];
          });
        }
        return curr;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Fetch conversations
  const fetchConversations = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await api.get('/chat/conversations', {
        params: {
          status: statusFilter,
          search: searchQuery || undefined,
        },
      });
      if (res.data?.data?.conversations) {
        setConversations(res.data.data.conversations);
      }
    } catch (err) {
      console.error('Failed to fetch chat conversations:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => fetchConversations(false), 8000);
    return () => clearInterval(interval);
  }, [statusFilter, searchQuery]);

  // Load messages when conversation is selected
  const selectConversation = async (conv) => {
    setSelectedConv(conv);
    setMessagesLoading(true);

    if (socketRef.current) {
      socketRef.current.emit('join_conversation', conv.id);
    }

    try {
      const res = await api.get(`/chat/conversations/${conv.id}/messages`);
      if (res.data?.data?.messages) {
        setMessages(res.data.data.messages);
      }
      // Mark as read for admin
      await api.patch(`/chat/conversations/${conv.id}/read`, {
        readerType: 'ADMIN',
      });
      // Update local unread
      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, unreadByAdmin: 0 } : c))
      );
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  // Auto-scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message
  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !selectedConv || sending) return;

    const text = inputText.trim();
    setInputText('');
    setSending(true);

    try {
      const res = await api.post('/chat/send', {
        conversationId: selectedConv.id,
        message: text,
        senderType: 'ADMIN',
      });

      if (res.data?.data?.message) {
        const newMsg = res.data.data.message;
        setMessages((prev) => [...prev, newMsg]);
        fetchConversations(false);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  // Toggle resolve status
  const handleToggleStatus = async () => {
    if (!selectedConv) return;
    const newStatus = selectedConv.status === 'ACTIVE' ? 'RESOLVED' : 'ACTIVE';
    try {
      await api.patch(`/chat/conversations/${selectedConv.id}/status`, {
        status: newStatus,
      });
      setSelectedConv((prev) => ({ ...prev, status: newStatus }));
      fetchConversations(false);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const getCustomerName = (conv) => {
    if (conv.user?.name) return conv.user.name;
    if (conv.guestName) return conv.guestName;
    return 'Sacred Guest';
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Box sx={{ height: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column' }}>
      {/* Page Header */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: CLAY.charcoal, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SupportIcon sx={{ color: CLAY.gold }} /> Live Support & Customer Chat
          </Typography>
          <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
            Real-time two-way communication between Admin Support and Mobile App Users
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            icon={<ActiveIcon sx={{ fontSize: '14px !important', color: socketConnected ? '#2E7D32' : '#C62828' }} />}
            label={socketConnected ? 'Live Gateway Connected' : 'Connecting Gateway...'}
            size="small"
            sx={{
              backgroundColor: socketConnected ? 'rgba(46,125,50,0.1)' : 'rgba(198,40,40,0.1)',
              color: socketConnected ? '#2E7D32' : '#C62828',
              fontWeight: 600,
              fontSize: '11px',
            }}
          />
          <Tooltip title="Refresh Conversations">
            <IconButton onClick={() => fetchConversations()} size="small">
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Split Layout */}
      <Paper
        elevation={0}
        sx={{
          flex: 1,
          minHeight: '600px',
          height: 'calc(100vh - 200px)',
          display: 'flex',
          flexDirection: 'row',
          borderRadius: '16px',
          border: `1px solid ${CLAY.divider}`,
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Left Panel: Conversation List */}
        <Box
          sx={{
            width: { xs: '280px', sm: '320px', md: '360px' },
            minWidth: { xs: '260px', sm: '290px', md: '320px' },
            maxWidth: { xs: '300px', sm: '340px', md: '380px' },
            flexShrink: 0,
            borderRight: `1px solid ${CLAY.divider}`,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FAFAFA',
            height: '100%',
            overflow: 'hidden',
          }}
        >
          {/* Search Bar */}
          <Box sx={{ p: 1.5, pb: 1 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search customers, phone, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: CLAY.warmGrey, fontSize: 20 }} />
                  </InputAdornment>
                ),
                sx: { borderRadius: '12px', backgroundColor: '#FFFFFF', fontSize: '13px' },
              }}
            />
          </Box>

          {/* Filter Tabs */}
          <Box sx={{ px: 1, borderBottom: `1px solid ${CLAY.divider}` }}>
            <Tabs
              value={statusFilter}
              onChange={(e, val) => setStatusFilter(val)}
              variant="fullWidth"
              sx={{
                minHeight: 36,
                '& .MuiTab-root': {
                  minHeight: 36,
                  py: 0.5,
                  fontSize: '12px',
                  fontWeight: 600,
                  textTransform: 'none',
                },
              }}
            >
              <Tab label="All" value="ALL" />
              <Tab label="Active" value="ACTIVE" />
              <Tab label="Resolved" value="RESOLVED" />
            </Tabs>
          </Box>

          {/* Conversations Scrollable List */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress size={28} sx={{ color: CLAY.gold }} />
              </Box>
            ) : conversations.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <SupportIcon sx={{ fontSize: 40, color: CLAY.warmGrey, opacity: 0.5, mb: 1 }} />
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
                  No conversations found
                </Typography>
              </Box>
            ) : (
              conversations.map((conv) => {
                const isSelected = selectedConv?.id === conv.id;
                const name = getCustomerName(conv);
                const lastMsg = conv.messages && conv.messages[0];
                const unread = conv.unreadByAdmin || 0;

                return (
                  <Box
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    sx={{
                      p: 1.5,
                      mb: 1,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'rgba(251,192,45,0.12)' : '#FFFFFF',
                      border: `1px solid ${isSelected ? CLAY.gold : 'rgba(0,0,0,0.06)'}`,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        backgroundColor: isSelected ? 'rgba(251,192,45,0.15)' : '#F5F5F5',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Badge
                        color="error"
                        badgeContent={unread}
                        invisible={unread === 0}
                        sx={{ '& .MuiBadge-badge': { fontWeight: 'bold', fontSize: '10px' } }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: conv.userId ? CLAY.goldDark : CLAY.maroon,
                            color: '#FFF',
                            width: 38,
                            height: 38,
                            fontSize: '14px',
                            fontWeight: 600,
                          }}
                        >
                          {name[0]?.toUpperCase() || 'S'}
                        </Avatar>
                      </Badge>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: unread > 0 ? 700 : 600,
                              color: CLAY.charcoal,
                              fontSize: '13px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: CLAY.warmGrey, fontSize: '10px' }}>
                            {formatTime(conv.lastMessageAt)}
                          </Typography>
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            color: unread > 0 ? CLAY.charcoal : CLAY.warmGrey,
                            fontWeight: unread > 0 ? 600 : 400,
                            fontSize: '11px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            mt: 0.25,
                          }}
                        >
                          {lastMsg ? lastMsg.message : 'Started a conversation'}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })
            )}
          </Box>
        </Box>

        {/* Right Panel: Active Chat Window */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF', height: '100%', overflow: 'hidden' }}>
          {selectedConv ? (
            <>
              {/* Active Chat Header */}
              <Box
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${CLAY.divider}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: '#FAF9F6',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar
                    sx={{
                      bgcolor: selectedConv.userId ? CLAY.goldDark : CLAY.maroon,
                      width: 42,
                      height: 42,
                      fontWeight: 600,
                    }}
                  >
                    {getCustomerName(selectedConv)[0]?.toUpperCase() || 'U'}
                  </Avatar>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: CLAY.charcoal, fontSize: '15px' }}>
                        {getCustomerName(selectedConv)}
                      </Typography>
                      <Chip
                        label={selectedConv.userId ? 'Registered User' : 'Guest App Visitor'}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '10px',
                          fontWeight: 600,
                          backgroundColor: selectedConv.userId ? 'rgba(46,125,50,0.1)' : 'rgba(245,124,0,0.1)',
                          color: selectedConv.userId ? '#2E7D32' : '#F57C00',
                        }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1.5, mt: 0.25 }}>
                      {selectedConv.user?.phone && (
                        <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 12 }} /> {selectedConv.user.phone}
                        </Typography>
                      )}
                      {selectedConv.user?.email && (
                        <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 12 }} /> {selectedConv.user.email}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>

                {/* Status Toggle */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleToggleStatus}
                  startIcon={selectedConv.status === 'ACTIVE' ? <CheckCircleIcon /> : <ActiveIcon />}
                  sx={{
                    borderRadius: '20px',
                    borderColor: selectedConv.status === 'ACTIVE' ? '#2E7D32' : CLAY.gold,
                    color: selectedConv.status === 'ACTIVE' ? '#2E7D32' : CLAY.charcoal,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '12px',
                    '&:hover': {
                      backgroundColor: 'rgba(46,125,50,0.06)',
                    },
                  }}
                >
                  {selectedConv.status === 'ACTIVE' ? 'Mark Resolved' : 'Reopen Chat'}
                </Button>
              </Box>

              {/* Messages Stream */}
              <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5, backgroundColor: '#FCFBF8' }}>
                {messagesLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress size={30} sx={{ color: CLAY.gold }} />
                  </Box>
                ) : messages.length === 0 ? (
                  <Box sx={{ textAlign: 'center', p: 4 }}>
                    <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
                      No messages in this chat yet.
                    </Typography>
                  </Box>
                ) : (
                  messages.map((msg) => {
                    const isAdmin = msg.senderType === 'ADMIN';

                    return (
                      <Box
                        key={msg.id}
                        sx={{
                          display: 'flex',
                          justifyContent: isAdmin ? 'flex-end' : 'flex-start',
                          mb: 1.5,
                        }}
                      >
                        <Box
                          sx={{
                            maxWidth: '68%',
                            p: 1.5,
                            borderRadius: isAdmin ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            backgroundColor: isAdmin ? '#FBC02D' : '#FFFFFF',
                            color: isAdmin ? '#212121' : '#212121',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            border: `1px solid ${isAdmin ? '#F9A825' : 'rgba(0,0,0,0.08)'}`,
                          }}
                        >
                          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '10px', color: isAdmin ? '#5D4037' : '#757575', display: 'block', mb: 0.25 }}>
                            {isAdmin ? 'Support Priest (You)' : msg.senderName || 'Customer'}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '13px', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
                            {msg.message}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            <Typography variant="caption" sx={{ fontSize: '9px', color: isAdmin ? 'rgba(0,0,0,0.6)' : '#9E9E9E' }}>
                              {formatTime(msg.createdAt)}
                            </Typography>
                            {isAdmin && <DoneAllIcon sx={{ fontSize: 12, color: 'rgba(0,0,0,0.6)' }} />}
                          </Box>
                        </Box>
                      </Box>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </Box>

              {/* Quick Replies Bar */}
              <Box
                sx={{
                  px: 2,
                  py: 1,
                  borderTop: `1px solid ${CLAY.divider}`,
                  backgroundColor: '#FAF9F6',
                  overflowX: 'auto',
                  display: 'flex',
                  gap: 1,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  maxWidth: '100%',
                }}
              >
                <Chip
                  icon={<QuickReplyIcon sx={{ fontSize: 14 }} />}
                  label="Quick Replies:"
                  size="small"
                  variant="outlined"
                  sx={{ borderColor: 'transparent', fontWeight: 600, fontSize: '11px', color: CLAY.warmGrey }}
                />
                {QUICK_REPLIES.map((reply, i) => (
                  <Chip
                    key={i}
                    label={reply}
                    size="small"
                    onClick={() => setInputText(reply)}
                    sx={{
                      cursor: 'pointer',
                      fontSize: '11px',
                      backgroundColor: 'rgba(251,192,45,0.12)',
                      color: CLAY.charcoal,
                      border: '1px solid rgba(251,192,45,0.3)',
                      '&:hover': {
                        backgroundColor: 'rgba(251,192,45,0.25)',
                      },
                    }}
                  />
                ))}
              </Box>

              {/* Message Input Box */}
              <Box
                component="form"
                onSubmit={handleSendMessage}
                sx={{
                  p: 1.5,
                  px: 2,
                  borderTop: `1px solid ${CLAY.divider}`,
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  flexShrink: 0,
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={3}
                  placeholder="Type your response to the customer... (Enter to send)"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      fontSize: '13.5px',
                      backgroundColor: '#FAFAFA',
                    },
                  }}
                />
                <Button
                  variant="contained"
                  type="submit"
                  disabled={!inputText.trim() || sending}
                  sx={{
                    flexShrink: 0,
                    borderRadius: '12px',
                    px: 2.5,
                    height: 42,
                    backgroundColor: CLAY.gold,
                    color: '#212121',
                    fontWeight: 700,
                    fontSize: '13.5px',
                    boxShadow: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    whiteSpace: 'nowrap',
                    '&:hover': {
                      backgroundColor: CLAY.goldDark,
                      boxShadow: '0 2px 8px rgba(251,192,45,0.3)',
                    },
                    '&.Mui-disabled': {
                      backgroundColor: 'rgba(0,0,0,0.08)',
                      color: 'rgba(0,0,0,0.3)',
                    },
                  }}
                >
                  {sending ? (
                    <CircularProgress size={18} sx={{ color: '#212121' }} />
                  ) : (
                    <>
                      <span>Send</span>
                      <SendIcon sx={{ fontSize: 17 }} />
                    </>
                  )}
                </Button>
              </Box>
            </>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <SupportIcon sx={{ fontSize: 64, color: CLAY.gold, opacity: 0.4, mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: CLAY.charcoal, mb: 0.5 }}>
                No Conversation Selected
              </Typography>
              <Typography variant="body2" sx={{ color: CLAY.warmGrey, maxWidth: 360, textAlign: 'center' }}>
                Select a customer conversation from the left to view message history and reply in real time.
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
