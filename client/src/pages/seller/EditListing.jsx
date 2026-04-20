import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mandis, setMandis] = useState([]);
  const [formData, setFormData] = useState({
    breed: '',
    age: '',
    gender: '',
    weight: '',
    price: '',
    location: '',
    description: '',
    medicalCondition: '',
    additionalInfo: '',
    mandi: '',
  });

  useEffect(() => {
    fetchListing();
    fetchMandis();
  }, [id]);

  const fetchMandis = async () => {
    try {
      const response = await api.get('/api/mandis');
      if (response.data.success) {
        setMandis(response.data.mandis);
      }
    } catch (error) {
      console.error('Error fetching mandis:', error);
    }
  };

  const fetchListing = async () => {
    try {
      const response = await api.get(`/api/animals/${id}`);
      if (response.data.success) {
        const listing = response.data.animal;
        setFormData({
          breed: listing.breed || '',
          age: listing.age || '',
          gender: listing.gender || '',
          weight: listing.weight || '',
          price: listing.price || '',
          location: listing.location?.city || '',
          description: listing.description || '',
          medicalCondition: listing.medicalCondition || '',
          additionalInfo: listing.additionalInfo || '',
          mandi: listing.mandi?._id || listing.mandi || '',
        });
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      alert('Error loading listing');
      navigate('/my-listings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.breed || !formData.age || !formData.gender || !formData.weight || !formData.price || !formData.location) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.put(`/api/animals/${id}`, formData);

      if (response.data.success) {
        alert('Listing updated successfully!');
        navigate('/my-listings');
      }
    } catch (error) {
      console.error('Error updating listing:', error);
      alert(error.response?.data?.message || 'Error updating listing');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#0a0a0a]">
        <Sidebar />
        <div className="flex-1 ml-20 flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Edit Listing</h1>
            <p className="text-gray-400">Update your listing details</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Details */}
            <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-4">Basic Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Breed <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.breed}
                    onChange={handleChange('breed')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Age (months) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={handleChange('age')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.gender}
                    onChange={handleChange('gender')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Weight (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.weight}
                    onChange={handleChange('weight')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Price (PKR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={handleChange('price')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Location (City) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={handleChange('location')}
                    placeholder="e.g., Islamabad"
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Mandi (Seasonal Marketplace) <span className="text-gray-500 text-sm">(Optional)</span>
                  </label>
                  <select
                    value={formData.mandi}
                    onChange={handleChange('mandi')}
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                  >
                    <option value="">No Mandi (General Listing)</option>
                    {mandis.map((mandi) => (
                      <option key={mandi._id} value={mandi._id}>
                        {mandi.name} - {mandi.location} ({new Date(mandi.startDate).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                  <p className="text-gray-500 text-sm mt-1">
                    Tag your listing to a seasonal marketplace
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
              <h2 className="text-xl font-bold text-white mb-4">Additional Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={handleChange('description')}
                    rows="4"
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none resize-none"
                    placeholder="Describe your animal..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Medical Condition
                  </label>
                  <textarea
                    value={formData.medicalCondition}
                    onChange={handleChange('medicalCondition')}
                    rows="3"
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none resize-none"
                    placeholder="Any health issues or vaccinations..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Additional Info
                  </label>
                  <textarea
                    value={formData.additionalInfo}
                    onChange={handleChange('additionalInfo')}
                    rows="3"
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none resize-none"
                    placeholder="Any other important information..."
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/my-listings')}
                className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3c] text-white rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {submitting ? 'Updating...' : 'Update Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditListing;
