import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaTrash, FaMapMarkerAlt, FaBox } from 'react-icons/fa';
import { authHeader, getStoredUser, API_BASE_URL } from '../lib/auth';

const statusStyles = {
  pending: 'bg-yellow-400/90 text-yellow-900',
  scheduled: 'bg-blue-400/90 text-blue-900',
  collected: 'bg-green-400/90 text-green-900',
  rejected: 'bg-red-400/90 text-red-900',
};

const ProductCard = ({ product, onDelete }) => {
  const userInfo = getStoredUser();
  const ownerId = product.user?._id || product.user;
  const isOwner = userInfo && userInfo.id === ownerId;

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (window.confirm('Are you sure you want to delete this request?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/ewaste/${product._id}`, {
          method: 'DELETE',
          headers: {
            ...authHeader(),
          },
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to delete request');
        }

        onDelete(product._id);
      } catch (error) {
        console.error('Delete failed:', error);
        alert(error.message || 'Failed to delete request');
      }
    }
  };

  return (
    <Link to={`/product/${product._id}`}>
      <motion.div
        whileHover={{ y: -5 }}
        className="relative bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        {isOwner && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleDelete}
            className="absolute top-2 right-2 z-10 bg-red-500 hover:bg-red-600 text-white 
              p-2 rounded-full shadow-md transition duration-300 ease-in-out"
          >
            <FaTrash className="w-4 h-4" />
          </motion.button>
        )}

        <div className="aspect-square">
          <img
            src={product.imageUrl || 'https://via.placeholder.com/400?text=No+Image'}
            alt={product.itemName}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400?text=No+Image';
            }}
          />
        </div>

        {/* Status Tag */}
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          <span className={`backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[product.status] || 'bg-gray-400/90 text-gray-900'}`}>
            {product.status}
          </span>
        </div>

        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.itemName}</h3>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
            <div className="flex items-center gap-1">
              <FaMapMarkerAlt className="text-green-500" />
              {product.location}
            </div>
            <div className="flex items-center gap-1">
              <FaBox className="text-green-500" />
              {product.quantity} item(s)
            </div>
          </div>

          <div className="text-sm text-gray-500">{product.weight} kg &middot; {product.category}</div>
        </div>
      </motion.div>
    </Link>
  );
};

export default ProductCard;
