import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const isSeller = user?.role === 'seller' || user?.role === 'vendor';

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrderDetails();
  }, [isAuthenticated, id, navigate]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/orders/${id}`);
      if (response.data.success) {
        setOrder(response.data.order);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      if (error.response?.status === 404 || error.response?.status === 403) {
        navigate('/orders');
      }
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'confirmed':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'shipped':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
        );
      case 'delivered':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'cancelled':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Order not found</p>
          <button
            onClick={() => navigate('/orders')}
            className="mt-4 px-6 py-2 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {isSeller ? <Sidebar /> : <BuyerNavbar />}

      <div className={`max-w-7xl mx-auto px-6 py-8 ${isSeller ? 'ml-20 mt-8' : 'mt-20'}`}>
        {/* Back Button */}
        <button
          onClick={() => navigate(isSeller ? '/vendor-orders' : '/orders')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Orders
        </button>

        <h1 className="text-3xl font-bold text-white mb-8 uppercase tracking-wider">
          Order Details
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Order ID</p>
                  <p className="text-white font-mono text-lg">#{order._id.slice(-12)}</p>
                </div>
                <span className={`px-4 py-2 rounded-lg text-sm font-medium border ${getStatusColor(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Order Date</p>
                  <p className="text-white text-sm">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Payment Method</p>
                  <p className="text-white text-sm uppercase">{order.paymentMethod}</p>
                </div>
                {order.trackingNumber && (
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Tracking Number</p>
                    <p className="text-white text-sm font-mono">{order.trackingNumber}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Timeline */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-6">Order Timeline</h2>
              
              <div className="space-y-4">
                {order.statusHistory.map((history, index) => (
                  <div key={index} className="flex gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${getStatusColor(history.status)}`}>
                      {getStatusIcon(history.status)}
                    </div>
                    <div className="flex-1 pt-2">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-white font-semibold capitalize">{history.status}</h3>
                        <span className="text-gray-400 text-sm">
                          {new Date(history.timestamp).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {history.note && (
                        <p className="text-gray-400 text-sm">{history.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-6">Order Items</h2>
              
              <div className="space-y-4">
                {order.products?.filter(item => item.product).map((item, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-[#0a0a0a] rounded-lg">
                    <img
                      src={item.product?.images?.[0] || '/placeholder.png'}
                      alt={item.product?.name || 'Product'}
                      className="w-24 h-24 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="text-white font-medium mb-2">{item.product?.name || 'Unknown Product'}</h3>
                      <p className="text-gray-400 text-sm capitalize mb-1">{item.product?.category || 'N/A'}</p>
                      <div className="flex items-center gap-4">
                        <p className="text-gray-400 text-sm">Qty: {item.quantity}</p>
                        <p className="text-gray-400 text-sm">Price: PKR {item.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#99744A] font-bold text-lg">
                        PKR {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Contact Info */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                {isSeller ? 'Customer Information' : 'Vendor Information'}
              </h2>
              
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Name</p>
                  <p className="text-white text-sm">{isSeller ? order.buyer?.name : order.vendor?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Email</p>
                  <p className="text-white text-sm">{isSeller ? order.buyer?.email : order.vendor?.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Phone</p>
                  <p className="text-white text-sm">{isSeller ? order.buyer?.phone : order.vendor?.phone || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Shipping Address</h2>
              
              <div className="space-y-1 text-sm text-gray-300">
                <p className="font-semibold text-white">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.address}</p>
                <p>
                  {order.shippingAddress.city}
                  {order.shippingAddress.postalCode && ` - ${order.shippingAddress.postalCode}`}
                </p>
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Price Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-white">PKR {order.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white">Included</span>
                </div>
                <div className="border-t border-white/10 pt-3 flex justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-[#99744A] font-bold text-xl">
                    PKR {order.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
