import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalListings: 0,
    pending: 0,
    sold: 0,
    rejected: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
  }, []);

  const fetchStats = async () => {
    try {
      const [animalsRes, productsRes, ordersRes] = await Promise.all([
        api.get('/api/animals/seller/my-listings'),
        api.get('/api/products/vendor/my-products'),
        api.get('/api/orders/vendor')
      ]);
      
      if (animalsRes.data.success && productsRes.data.success) {
        // Count delivered product orders for "sold" stat
        let soldProductsCount = 0;
        if (ordersRes.data.success && ordersRes.data.orders) {
          soldProductsCount = ordersRes.data.orders.filter(
            order => order.status === 'delivered'
          ).length;
        }

        // Calculate total listings (active animals + all products)
        const activeAnimals = animalsRes.data.counts.active || 0;
        const totalProducts = productsRes.data.products.length || 0;

        setStats({
          totalListings: activeAnimals + totalProducts,
          pending: animalsRes.data.counts.pending || 0,
          sold: (animalsRes.data.counts.sold || 0) + soldProductsCount,
          rejected: animalsRes.data.counts.rejected || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const [animalsRes, productsRes] = await Promise.all([
        api.get('/api/animals/seller/my-listings'),
        api.get('/api/products/vendor/my-products')
      ]);
      
      const activities = [];
      
      // Add recent animals
      if (animalsRes.data.success && animalsRes.data.animals) {
        animalsRes.data.animals.slice(0, 5).forEach(animal => {
          activities.push({
            id: animal._id,
            type: 'animal',
            title: animal.breed,
            category: animal.category,
            status: animal.approvalStatus,
            price: animal.price,
            image: animal.images?.[0],
            createdAt: animal.createdAt,
          });
        });
      }
      
      // Add recent products
      if (productsRes.data.success && productsRes.data.products) {
        productsRes.data.products.slice(0, 5).forEach(product => {
          activities.push({
            id: product._id,
            type: 'product',
            title: product.name,
            category: product.category,
            status: 'active',
            price: product.price,
            image: product.images?.[0],
            createdAt: product.createdAt,
          });
        });
      }
      
      // Sort by date and take most recent 4
      activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setRecentActivity(activities.slice(0, 4));
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8 max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Dashboard
            </h1>
            <p className="text-gray-400">
              Overview of your listings and activity
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5 animate-pulse">
                    <div className="h-20 bg-white/5 rounded"></div>
                  </div>
                ))}
              </>
            ) : (
              <>
                {/* Total Listings */}
                <div className="bg-[#1c1c1c] rounded-lg p-4 border border-white/5 hover:border-[#99744A]/20 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#99744A]/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stats.totalListings}</div>
                  <div className="text-xs text-gray-400">Total Listings</div>
                </div>

                {/* Pending Approval */}
                <div className="bg-[#1c1c1c] rounded-lg p-4 border border-white/5 hover:border-[#B89968]/20 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#B89968]/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#B89968]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stats.pending}</div>
                  <div className="text-xs text-gray-400">Pending</div>
                </div>

                {/* Sold Animals */}
                <div className="bg-[#1c1c1c] rounded-lg p-4 border border-white/5 hover:border-[#8ba888]/20 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#8ba888]/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#8ba888]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stats.sold}</div>
                  <div className="text-xs text-gray-400">Sold</div>
                </div>

                {/* Rejected - Smaller */}
                <div className="bg-[#1c1c1c] rounded-lg p-4 border border-white/5 hover:border-[#9a8a7a]/20 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#9a8a7a]/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#9a8a7a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stats.rejected}</div>
                  <div className="text-xs text-gray-400">Rejected</div>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-6 mb-6">
            {/* Manage Profile Section - 2 columns */}
            <div className="lg:col-span-2">
              <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6 h-full">
                <h2 className="text-lg font-semibold text-white mb-6 text-center">Manage Profile</h2>
                
                <div className="space-y-2">
                  <button 
                    onClick={() => navigate('/profile')}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/10 rounded-lg transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-[#99744A] group-hover:text-[#7d5f3d] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Edit Profile</span>
                    </div>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>

                  <button 
                    onClick={() => navigate('/profile')}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/10 rounded-lg transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-[#99744A] group-hover:text-[#7d5f3d] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Account Settings</span>
                    </div>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>

                  <button 
                    onClick={() => navigate('/profile')}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white/5 hover:bg-white/10 rounded-lg transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-[#99744A] group-hover:text-[#7d5f3d] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Change Password</span>
                    </div>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions Section - 4 columns */}
            <div className="lg:col-span-4">
              <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6 h-full">
                <h2 className="text-lg font-semibold text-white mb-6">Quick Actions</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button 
                    onClick={() => navigate('/add-listing')}
                    className="flex items-center gap-4 p-4 bg-[#99744A] hover:bg-[#7d5f3d] rounded-lg transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">Add New Listing</div>
                      <div className="text-xs text-white/70">Create animal listing</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => navigate('/my-listings')}
                    className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#99744A]/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">View Animals</div>
                      <div className="text-xs text-gray-400">Manage your animals</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => navigate('/my-products')}
                    className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#99744A]/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">View Products</div>
                      <div className="text-xs text-gray-400">Manage your products</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => navigate('/chat')}
                    className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#99744A]/10 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">Messages</div>
                      <div className="text-xs text-gray-400">Chat with buyers</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity - Full Width */}
          <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
              <button 
                onClick={() => navigate('/my-listings')}
                className="text-sm text-[#99744A] hover:text-[#7d5f3d] transition-colors"
              >
                View all
              </button>
            </div>

            {recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-400 text-sm mb-2">No recent activity</p>
                <p className="text-gray-500 text-xs">Your activity will appear here</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => item.type === 'animal' ? navigate(`/edit-listing/${item.id}`) : navigate(`/edit-product/${item.id}`)}
                    className="bg-white/5 rounded-lg overflow-hidden border border-white/5 hover:border-[#99744A]/30 transition-all cursor-pointer group"
                  >
                    {/* Image */}
                    <div className="aspect-video bg-[#0a0a0a] overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-white font-semibold text-sm truncate flex-1">{item.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                          item.status === 'approved' ? 'bg-green-500/10 text-green-400' :
                          item.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                          item.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                          'bg-blue-500/10 text-blue-400'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400 capitalize">{item.category}</span>
                        <span className="text-[#99744A] font-semibold text-sm">
                          PKR {item.price?.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
