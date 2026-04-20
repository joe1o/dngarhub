import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const VendorOrders = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'vendor' && user?.role !== 'seller') {
      navigate('/dashboard');
      return;
    }
    fetchOrders();
  }, [isAuthenticated, user, navigate]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/orders/vendor');
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'confirmed': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'shipped': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'delivered': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      const response = await api.put(`/api/orders/${orderId}/status`, {
        status: newStatus,
        note: newStatus === 'shipped' ? 'Order shipped' : null,
      });

      if (response.data.success) {
        alert('Order status updated successfully');
        fetchOrders();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdating(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'pending': 'confirmed',
      'confirmed': 'shipped',
      'shipped': 'delivered',
    };
    return statusFlow[currentStatus];
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#0a0a0a]">
        <Sidebar />
        <div className="flex-1 ml-20 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8 uppercase tracking-wider">Order Management</h1>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto">
            {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  filter === status
                    ? 'bg-[#99744A] text-white'
                    : 'bg-[#1c1c1c] text-gray-400 hover:bg-white/5'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm mb-2">No orders found</p>
              <p className="text-gray-500 text-xs">Orders will appear here when customers purchase your products</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-[#1c1c1c] rounded-lg border border-white/5 overflow-hidden hover:border-[#99744A]/30 transition-colors"
                >
                  {/* Order Header */}
                  <div className="p-6 border-b border-white/5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="text-gray-400 text-xs mb-1">Order ID</p>
                          <p className="text-white font-mono text-sm">#{order._id.slice(-8)}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs mb-1">Date</p>
                          <p className="text-white text-sm">
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs mb-1">Customer</p>
                          <p className="text-white text-sm">{order.buyer?.name || 'Unknown Customer'}</p>
                        </div>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-6">
                    <div className="space-y-3 mb-4">
                      {order.products?.filter(item => item.product).map((item, index) => (
                        <div key={index} className="flex gap-4">
                          <img
                            src={item.product?.images?.[0] || '/placeholder.png'}
                            alt={item.product?.name || 'Product'}
                            className="w-20 h-20 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h3 className="text-white font-medium mb-1">{item.product?.name || 'Unknown Product'}</h3>
                            <p className="text-gray-400 text-sm capitalize">{item.product?.category || 'N/A'}</p>
                            <p className="text-gray-400 text-sm">Quantity: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[#99744A] font-semibold">
                              PKR {(item.price * item.quantity).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    <div className="p-4 bg-[#0a0a0a] rounded-lg border border-white/5 mb-4">
                      <h4 className="text-white text-sm font-semibold mb-2">Shipping Address</h4>
                      <p className="text-gray-400 text-sm">{order.shippingAddress.fullName}</p>
                      <p className="text-gray-400 text-sm">{order.shippingAddress.phone}</p>
                      <p className="text-gray-400 text-sm">{order.shippingAddress.address}</p>
                      <p className="text-gray-400 text-sm">
                        {order.shippingAddress.city}
                        {order.shippingAddress.postalCode && ` - ${order.shippingAddress.postalCode}`}
                      </p>
                    </div>

                    {/* Actions & Total */}
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        {getNextStatus(order.status) && (
                          <button
                            onClick={() => handleUpdateStatus(order._id, getNextStatus(order.status))}
                            disabled={updating === order._id}
                            className="px-4 py-2 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm rounded-lg transition-colors disabled:opacity-50"
                          >
                            {updating === order._id ? 'Updating...' : `Mark as ${getNextStatus(order.status)}`}
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/orders/${order._id}`)}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-sm rounded-lg transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-400 text-sm mb-1">Total Amount</p>
                        <p className="text-white text-xl font-bold">
                          PKR {order.totalAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorOrders;
