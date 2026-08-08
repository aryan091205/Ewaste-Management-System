import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaSort, FaSearch, FaBoxOpen, FaTruck, FaCheckCircle, FaClock } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { API_BASE_URL } from '../lib/auth';

const statusLabel = {
  pending: 'Pending Pickup',
  scheduled: 'Pickup Scheduled',
  collected: 'Collected',
  rejected: 'Rejected',
};

const statusColor = {
  pending: 'bg-yellow-400/90 text-yellow-900',
  scheduled: 'bg-blue-400/90 text-blue-900',
  collected: 'bg-green-400/90 text-green-900',
  rejected: 'bg-red-400/90 text-red-900',
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all', // all, pending, scheduled, collected
    sort: 'recent',
    search: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/ewaste/all`);
      const data = await response.json();
      setProducts(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch pickup requests');
      setLoading(false);
    }
  };

  const handleViewDetails = (productId) => {
    navigate(`/product/${productId}`);
  };

  const filteredProducts = products.filter(product => {
    if (filters.status !== 'all' && product.status !== filters.status) return false;
    if (filters.search && !product.itemName.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    switch (filters.sort) {
      case 'weight-low':
        return (a.weight || 0) - (b.weight || 0);
      case 'weight-high':
        return (b.weight || 0) - (a.weight || 0);
      case 'recent':
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  const FilterButton = ({ active, onClick, children }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-sm ${active
          ? 'bg-green-500 text-white shadow-md'
          : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
        } transition-colors`}
    >
      {children}
    </motion.button>
  );

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 font-rubik">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900">Pickup Requests</h2>
              <div className="flex-1 relative max-w-md">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-full border focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-gray-500 w-20">Status:</span>
                <div className="flex gap-2 flex-wrap">
                  <FilterButton active={filters.status === 'all'} onClick={() => setFilters(prev => ({ ...prev, status: 'all' }))}>
                    <FaBoxOpen className="text-xs" /> All
                  </FilterButton>
                  <FilterButton active={filters.status === 'pending'} onClick={() => setFilters(prev => ({ ...prev, status: 'pending' }))}>
                    <FaClock className="text-xs" /> Pending
                  </FilterButton>
                  <FilterButton active={filters.status === 'scheduled'} onClick={() => setFilters(prev => ({ ...prev, status: 'scheduled' }))}>
                    <FaTruck className="text-xs" /> Scheduled
                  </FilterButton>
                  <FilterButton active={filters.status === 'collected'} onClick={() => setFilters(prev => ({ ...prev, status: 'collected' }))}>
                    <FaCheckCircle className="text-xs" /> Collected
                  </FilterButton>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500 w-20">Sort by:</span>
                <div className="flex gap-2">
                  <FilterButton active={filters.sort === 'recent'} onClick={() => setFilters(prev => ({ ...prev, sort: 'recent' }))}>
                    <FaClock className="text-xs" /> Recent
                  </FilterButton>
                  <FilterButton active={filters.sort === 'weight-low'} onClick={() => setFilters(prev => ({ ...prev, sort: 'weight-low' }))}>
                    <FaSort className="text-xs" /> Weight: Low to High
                  </FilterButton>
                  <FilterButton active={filters.sort === 'weight-high'} onClick={() => setFilters(prev => ({ ...prev, sort: 'weight-high' }))}>
                    <FaSort className="text-xs rotate-180" /> Weight: High to Low
                  </FilterButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              <div className="relative">
                <img
                  src={product.imageUrl || 'https://via.placeholder.com/400?text=No+Image'}
                  alt={product.itemName}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 right-2">
                  <div className={`backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusColor[product.status] || 'bg-gray-400/90 text-gray-900'}`}>
                    <MdVerified className="text-base" />
                    {statusLabel[product.status] || product.status}
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{product.itemName}</h3>
                <div className="space-y-2 mb-4">
                  <p className="text-gray-600">Category: {product.category}</p>
                  <p className="text-gray-600">Condition: {product.condition}</p>
                  <p className="text-gray-600">Location: {product.location}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleViewDetails(product._id)}
                  className="w-full py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-medium"
                >
                  View Details
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 text-lg">No pickup requests found matching your criteria</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Products;
