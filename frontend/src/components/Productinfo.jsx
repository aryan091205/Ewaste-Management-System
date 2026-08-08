import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FaRecycle, FaLeaf, FaMapMarkerAlt, FaBox, FaWeightHanging, FaHistory, FaInfo, FaTrash, FaPhone, FaCalendarAlt } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { authHeader, getStoredUser, API_BASE_URL } from '../lib/auth';

const statusLabel = {
    pending: 'Pending Pickup',
    scheduled: 'Pickup Scheduled',
    collected: 'Collected',
    rejected: 'Rejected',
};

const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    scheduled: 'bg-blue-100 text-blue-800',
    collected: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const ProductInfo = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const userInfo = getStoredUser();

    useEffect(() => {
        if (id) {
            fetchProductDetails();
        }
    }, [id]);

    const fetchProductDetails = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/ewaste/${id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch pickup request details');
            }
            const data = await response.json();
            setProduct(data);
            setLoading(false);
        } catch (error) {
            console.error('Error in fetchProductDetails:', error);
            setError(error.message);
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/ewaste/${id}`, {
                method: 'DELETE',
                headers: { ...authHeader() },
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to delete request');
            }

            toast.success('Pickup request deleted');
            navigate('/main');
        } catch (error) {
            console.error('Delete failed:', error);
            toast.error(error.message || 'Failed to delete request');
        }
    };

    // Any logged-in user can act as a "collector" here and move the request forward.
    // In a real deployment this would be restricted to an admin/collector role.
    const handleStatusChange = async (newStatus) => {
        setUpdatingStatus(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/ewaste/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader(),
                },
                body: JSON.stringify({ status: newStatus }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to update status');
            }

            setProduct(data.ewaste);
            toast.success(`Status updated to "${statusLabel[newStatus]}"`);
        } catch (error) {
            console.error('Status update failed:', error);
            toast.error(error.message || 'Failed to update status');
        } finally {
            setUpdatingStatus(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (error || !product) {
        return (
            <div className="min-h-screen flex items-center justify-center text-red-500">
                {error || 'Pickup request not found'}
            </div>
        );
    }

    const ownerId = product.user?._id || product.user;
    const isOwner = userInfo && userInfo.id === ownerId;
    const co2Saved = (product.weight * 1.44).toFixed(2);

    return (
        <div className="min-h-screen bg-gray-50 py-24 px-4 sm:px-6 lg:px-8 font-rubik">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden"
            >
                <div className="relative">
                    <img
                        src={product.imageUrl || 'https://via.placeholder.com/800x400?text=No+Image'}
                        alt={product.itemName}
                        className="w-full h-72 object-cover"
                    />
                    <div className="absolute top-4 left-4">
                        <span className={`px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 ${statusColor[product.status] || 'bg-gray-100 text-gray-800'}`}>
                            <MdVerified /> {statusLabel[product.status] || product.status}
                        </span>
                    </div>
                    {isOwner && (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-md"
                        >
                            <FaTrash />
                        </button>
                    )}
                </div>

                <div className="p-8 space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{product.itemName}</h1>
                        <p className="text-gray-500">{product.category} &middot; {product.condition}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center gap-2 text-gray-700">
                            <FaWeightHanging className="text-green-500" /> {product.weight} kg
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                            <FaBox className="text-green-500" /> Qty: {product.quantity}
                        </div>
                        <div className="flex items-center gap-2 text-gray-700 col-span-2">
                            <FaMapMarkerAlt className="text-green-500" /> {product.location}
                        </div>
                        {product.preferredDate && (
                            <div className="flex items-center gap-2 text-gray-700">
                                <FaCalendarAlt className="text-green-500" /> {new Date(product.preferredDate).toLocaleDateString()}
                            </div>
                        )}
                        {product.contactPhone && (
                            <div className="flex items-center gap-2 text-gray-700">
                                <FaPhone className="text-green-500" /> {product.contactPhone}
                            </div>
                        )}
                    </div>

                    {/* Environmental impact */}
                    <div className="bg-green-50 rounded-lg p-4 flex items-center gap-3">
                        <FaLeaf className="text-green-600 text-xl" />
                        <div>
                            <p className="text-sm text-gray-600">Estimated environmental impact</p>
                            <p className="font-semibold text-green-800">~{co2Saved} kg CO₂ avoided once collected</p>
                        </div>
                    </div>

                    {/* Requester info */}
                    <div className="border-t pt-4">
                        <p className="text-sm text-gray-500 flex items-center gap-2">
                            <FaInfo /> Requested by {product.user?.name || 'a user'} on {new Date(product.createdAt).toLocaleDateString()}
                        </p>
                    </div>

                    {/* Status history */}
                    {product.statusHistory?.length > 0 && (
                        <div className="border-t pt-4">
                            <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-2">
                                <FaHistory /> Status History
                            </h3>
                            <ul className="space-y-1">
                                {product.statusHistory.map((entry, idx) => (
                                    <li key={idx} className="text-sm text-gray-600">
                                        <span className="capitalize font-medium">{entry.status}</span> &mdash; {new Date(entry.timestamp).toLocaleString()}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Status update controls (collector/admin action) */}
                    <div className="border-t pt-4">
                        <h3 className="font-semibold text-gray-800 mb-2">Update Pickup Status</h3>
                        <div className="flex flex-wrap gap-2">
                            {['pending', 'scheduled', 'collected', 'rejected'].map((s) => (
                                <button
                                    key={s}
                                    disabled={updatingStatus || product.status === s}
                                    onClick={() => handleStatusChange(s)}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                        product.status === s
                                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                            : 'bg-green-500 text-white hover:bg-green-600'
                                    }`}
                                >
                                    Mark as {statusLabel[s]}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            In a full deployment this would be restricted to an admin/collector role.
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Delete confirmation modal */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            className="bg-white rounded-xl p-6 max-w-sm w-full mx-4"
                        >
                            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                                <FaRecycle className="text-red-500" /> Delete this request?
                            </h3>
                            <p className="text-gray-600 mb-4">This action cannot be undone.</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1 py-2 rounded-md border border-gray-300 text-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="flex-1 py-2 rounded-md bg-red-500 text-white hover:bg-red-600"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProductInfo;
