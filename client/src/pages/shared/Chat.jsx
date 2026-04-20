import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const Chat = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const isSeller = user?.role === 'seller' || user?.role === 'vendor';

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchChats();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (chatId) {
      fetchChatById(chatId);
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [activeChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChats = async () => {
    try {
      const response = await api.get('/api/chat');
      if (response.data.success) {
        setChats(response.data.chats);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChatById = async (id) => {
    try {
      const response = await api.get(`/api/chat/${id}`);
      if (response.data.success) {
        setActiveChat(response.data.chat);
        // Mark as read
        await api.put(`/api/chat/${id}/read`);
        // Refresh chat list to update unread counts
        fetchChats();
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !activeChat) return;

    setSending(true);
    try {
      const response = await api.post(`/api/chat/${activeChat._id}/message`, {
        text: message.trim()
      });

      if (response.data.success) {
        // Append only the new message instead of replacing entire chat
        setActiveChat(prev => ({
          ...prev,
          messages: [...prev.messages, response.data.message],
          lastMessage: response.data.message.timestamp
        }));
        setMessage('');
        scrollToBottom();
        // Refresh chat list to update last message preview
        fetchChats();
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteChat = async (chatId, e) => {
    e.stopPropagation(); // Prevent opening the chat when clicking delete
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    try {
      const response = await api.delete(`/api/chat/${chatId}`);
      if (response.data.success) {
        // Remove from chats list
        setChats(chats.filter(chat => chat._id !== chatId));
        // If this was the active chat, clear it
        if (activeChat?._id === chatId) {
          setActiveChat(null);
          navigate('/chat');
        }
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
      alert('Failed to delete conversation');
    }
  };

  const getOtherUser = (chat) => {
    return chat.participants.find(p => p._id?.toString() !== user?.id);
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading chats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {isSeller ? <Sidebar /> : <BuyerNavbar />}

      <div className={`max-w-7xl mx-auto px-6 py-8 ${isSeller ? 'ml-20 mt-8' : 'mt-20'}`}>
        <h1 className="text-3xl font-bold text-white mb-8 uppercase tracking-wider">Messages</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <div className="lg:col-span-1 bg-[#1c1c1c] rounded overflow-hidden h-full">
            <div className="p-4 border-b border-white/10">
              <h2 className="text-white font-semibold uppercase tracking-wider text-sm">Conversations</h2>
            </div>

            <div className="overflow-y-auto h-[calc(100%-60px)]">
              {chats.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">
                  No conversations yet
                </div>
              ) : (
                chats.map((chat) => {
                  const otherUser = getOtherUser(chat);
                  return (
                    <button
                      key={chat._id}
                      onClick={() => navigate(`/chat/${chat._id}`)}
                      className={`w-full p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left ${
                        activeChat?._id === chat._id ? 'bg-white/10' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#99744A] flex items-center justify-center text-white font-bold shrink-0">
                          {otherUser?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="text-white font-semibold truncate">{otherUser?.name}</h3>
                            <div className="flex items-center gap-2">
                              {chat.unreadCount > 0 && (
                                <span className="bg-[#99744A] text-white text-xs px-2 py-1 rounded-full">
                                  {chat.unreadCount}
                                </span>
                              )}
                              <button
                                onClick={(e) => handleDeleteChat(chat._id, e)}
                                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                title="Delete conversation"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                          <p className="text-gray-400 text-sm truncate">{chat.lastMessageText}</p>
                          <p className="text-gray-500 text-xs mt-1">{formatTime(chat.lastMessage)}</p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 bg-[#1c1c1c] rounded flex flex-col h-full">
            {activeChat ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#99744A] flex items-center justify-center text-white font-bold">
                      {getOtherUser(activeChat)?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{getOtherUser(activeChat)?.name}</h3>
                      {activeChat.animalReference && (
                        <p className="text-gray-400 text-xs">
                          About: {activeChat.animalReference.breed} {activeChat.animalReference.category}
                        </p>
                      )}
                      {activeChat.productReference && (
                        <p className="text-gray-400 text-xs">
                          About: {activeChat.productReference.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Animal Reference Card */}
                {activeChat.animalReference && (
                  <div className="p-4 bg-[#0a0a0a] border-b border-white/10">
                    <div className="flex items-center gap-4 p-3 bg-[#1c1c1c] rounded">
                      {activeChat.animalReference.images?.[0] && (
                        <img
                          src={activeChat.animalReference.images[0]}
                          alt={activeChat.animalReference.breed}
                          className="w-16 h-16 object-cover rounded"
                        />
                      )}
                      <div>
                        <h4 className="text-white font-semibold">
                          {activeChat.animalReference.breed}
                        </h4>
                        <p className="text-gray-400 text-sm capitalize">
                          {activeChat.animalReference.category}
                        </p>
                        <p className="text-[#99744A] text-sm font-semibold">
                          PKR {activeChat.animalReference.price?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Product Reference Card */}
                {activeChat.productReference && (
                  <div className="p-4 bg-[#0a0a0a] border-b border-white/10">
                    <div className="flex items-center gap-4 p-3 bg-[#1c1c1c] rounded">
                      {activeChat.productReference.images?.[0] && (
                        <img
                          src={activeChat.productReference.images[0]}
                          alt={activeChat.productReference.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      )}
                      <div>
                        <h4 className="text-white font-semibold">
                          {activeChat.productReference.name}
                        </h4>
                        <p className="text-gray-400 text-sm capitalize">
                          {activeChat.productReference.category}
                        </p>
                        <p className="text-[#99744A] text-sm font-semibold">
                          PKR {activeChat.productReference.price?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {activeChat.messages.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-8">
                      No messages yet. Start the conversation!
                    </div>
                  ) : (
                    activeChat.messages.map((msg, index) => {
                      const isOwnMessage = msg.sender._id?.toString() === user?.id?.toString() || 
                                          msg.sender?._id?.toString() === user?._id?.toString();
                      return (
                        <div
                          key={index}
                          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                            <div
                              className={`px-4 py-2 rounded-lg ${
                                isOwnMessage
                                  ? 'bg-[#99744A] text-white'
                                  : 'bg-white/5 text-white'
                              }`}
                            >
                              <p className="text-sm">{msg.text}</p>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 px-1">
                              {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
                      disabled={sending}
                    />
                    <button
                      type="submit"
                      disabled={sending || !message.trim()}
                      className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                Select a conversation to start messaging
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
