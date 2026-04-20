import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalViews: 0,
    totalListings: 0,
  });
  const [topItems, setTopItems] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [timeRange, setTimeRange] = useState('all'); // all, month, week

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [animalsRes, productsRes, ordersRes] = await Promise.all([
        api.get('/api/animals/seller/my-listings'),
        api.get('/api/products/vendor/my-products'),
        api.get('/api/orders/vendor')
      ]);

      // Calculate total views
      let totalViews = 0;
      if (animalsRes.data.success && animalsRes.data.animals) {
        totalViews += animalsRes.data.animals.reduce((sum, animal) => sum + (animal.views || 0), 0);
      }
      if (productsRes.data.success && productsRes.data.products) {
        totalViews += productsRes.data.products.reduce((sum, product) => sum + (product.views || 0), 0);
      }

      // Calculate revenue and orders
      let totalRevenue = 0;
      let deliveredOrders = 0;
      if (ordersRes.data.success && ordersRes.data.orders) {
        const orders = ordersRes.data.orders;
        deliveredOrders = orders.filter(order => order.status === 'delivered').length;
        totalRevenue = orders
          .filter(order => order.status === 'delivered')
          .reduce((sum, order) => sum + order.totalAmount, 0);
      }

      // Get top performing items
      const allItems = [];
      if (animalsRes.data.success && animalsRes.data.animals) {
        animalsRes.data.animals.forEach(animal => {
          allItems.push({
            id: animal._id,
            name: animal.breed,
            type: 'Animal',
            views: animal.views || 0,
            price: animal.price,
            status: animal.approvalStatus,
            image: animal.images?.[0],
          });
        });
      }
      if (productsRes.data.success && productsRes.data.products) {
        productsRes.data.products.forEach(product => {
          allItems.push({
            id: product._id,
            name: product.name,
            type: 'Product',
            views: product.views || 0,
            price: product.price,
            status: 'active',
            image: product.images?.[0],
          });
        });
      }

      // Sort by views and take top 5
      allItems.sort((a, b) => b.views - a.views);
      setTopItems(allItems.slice(0, 5));

      // Get recent orders
      if (ordersRes.data.success && ordersRes.data.orders) {
        setRecentOrders(ordersRes.data.orders.slice(0, 5));
      }

      setStats({
        totalRevenue,
        totalOrders: deliveredOrders,
        totalViews,
        totalListings: (animalsRes.data.animals?.length || 0) + (productsRes.data.products?.length || 0),
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />
      
      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8 max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
              <p className="text-gray-400">Track your performance and insights</p>
            </div>

            {/* Time Range Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setTimeRange('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === 'all'
                    ? 'bg-[#99744A] text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                All Time
              </button>
              <button
                onClick={() => setTimeRange('month')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === 'month'
                    ? 'bg-[#99744A] text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                This Month
              </button>
              <button
                onClick={() => setTimeRange('week')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === 'week'
                    ? 'bg-[#99744A] text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                This Week
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Revenue */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-gray-400 text-sm mb-1">Total Revenue</h3>
                  <p className="text-2xl font-bold text-white">PKR {stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs text-green-500 mt-2">From delivered orders</p>
                </div>

                {/* Total Orders */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-gray-400 text-sm mb-1">Completed Orders</h3>
                  <p className="text-2xl font-bold text-white">{stats.totalOrders}</p>
                  <p className="text-xs text-blue-500 mt-2">Successfully delivered</p>
                </div>

                {/* Total Views */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-gray-400 text-sm mb-1">Total Views</h3>
                  <p className="text-2xl font-bold text-white">{stats.totalViews.toLocaleString()}</p>
                  <p className="text-xs text-purple-500 mt-2">Across all listings</p>
                </div>

                {/* Total Listings */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-[#99744A]/10 flex items-center justify-center">
                      <svg className="w-6 h-6 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-gray-400 text-sm mb-1">Active Listings</h3>
                  <p className="text-2xl font-bold text-white">{stats.totalListings}</p>
                  <p className="text-xs text-[#99744A] mt-2">Animals + Products</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Performing Items */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <h2 className="text-xl font-semibold text-white mb-6">Top Performing Items</h2>
                  
                  {topItems.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No items yet</p>
                  ) : (
                    <div className="space-y-4">
                      {topItems.map((item, index) => (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                          <div className="w-8 h-8 rounded-full bg-[#99744A] flex items-center justify-center text-white font-bold text-sm">
                            {index + 1}
                          </div>
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded"
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="text-white font-medium text-sm">{item.name}</h3>
                            <p className="text-gray-400 text-xs">{item.type}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-semibold text-sm">{item.views} views</p>
                            <p className="text-gray-400 text-xs">PKR {item.price.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Orders */}
                <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                  <h2 className="text-xl font-semibold text-white mb-6">Recent Orders</h2>
                  
                  {recentOrders.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No orders yet</p>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div key={order._id} className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium text-sm">
                              Order #{order._id.slice(-6)}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                              order.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                              order.status === 'confirmed' ? 'bg-yellow-500/20 text-yellow-400' :
                              order.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                              'bg-gray-500/20 text-gray-400'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-gray-400 text-xs">
                              {order.products?.length || 0} item(s)
                            </p>
                            <p className="text-white font-semibold text-sm">
                              PKR {order.totalAmount.toLocaleString()}
                            </p>
                          </div>
                          <p className="text-gray-500 text-xs mt-2">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
