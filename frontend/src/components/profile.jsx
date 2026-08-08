import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  FaRecycle,
  FaUser,
  FaEnvelope,
  FaMedal,
  FaLeaf,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { authHeader, getStoredUser, isLoggedIn, API_BASE_URL } from "../lib/auth";

const statusColor = {
  pending: "bg-yellow-100 text-yellow-800",
  scheduled: "bg-blue-100 text-blue-800",
  collected: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const Profile = () => {
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const userInfo = getStoredUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn()) {
      toast.error("Please log in to view your profile");
      navigate("/login");
      return;
    }
    fetchUserPosts();
  }, []);

  const fetchUserPosts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/ewaste/user-posts`, {
        headers: { ...authHeader() },
      });
      if (!response.ok) throw new Error("Failed to fetch your requests");
      const data = await response.json();
      setUserPosts(data);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      toast.error(error.message || "Failed to load your requests");
    } finally {
      setLoading(false);
    }
  };

  const totalWeight = userPosts.reduce((sum, p) => sum + (p.weight || 0), 0);
  const collectedWeight = userPosts
    .filter((p) => p.status === "collected")
    .reduce((sum, p) => sum + (p.weight || 0), 0);
  const co2Saved = (collectedWeight * 1.44).toFixed(2);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-24 px-4 sm:px-6 lg:px-8 font-rubik">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* User info card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-md p-6 flex items-center gap-4"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-semibold text-green-800">
              {userInfo?.name?.charAt(0).toUpperCase() || <FaUser />}
            </span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{userInfo?.name}</h1>
            <p className="text-gray-500 flex items-center gap-1">
              <FaEnvelope /> {userInfo?.email}
            </p>
          </div>
        </motion.div>

        {/* Impact stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <FaRecycle className="text-green-500 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{userPosts.length}</p>
            <p className="text-gray-500 text-sm">Pickup requests made</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <FaMedal className="text-yellow-500 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{totalWeight.toFixed(1)} kg</p>
            <p className="text-gray-500 text-sm">Total e-waste reported</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <FaLeaf className="text-green-600 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{co2Saved} kg</p>
            <p className="text-gray-500 text-sm">CO₂ avoided (collected items)</p>
          </div>
        </div>

        {/* User's requests */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Your Pickup Requests</h2>
            <Link to="/main" className="text-sm text-green-700 font-medium underline">
              + New request
            </Link>
          </div>

          {userPosts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              You haven't submitted any pickup requests yet.
            </p>
          ) : (
            <div className="space-y-3">
              {userPosts.map((post) => (
                <Link
                  key={post._id}
                  to={`/product/${post._id}`}
                  className="flex items-center justify-between border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{post.itemName}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <FaMapMarkerAlt className="text-green-500" /> {post.location} &middot; {post.weight} kg
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColor[post.status] || "bg-gray-100 text-gray-800"}`}>
                    {post.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
