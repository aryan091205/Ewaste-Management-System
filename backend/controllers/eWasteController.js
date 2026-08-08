const Ewaste = require('../models/EWaste');
const User = require('../models/User');
const { cloudinary } = require('../utils/cloudinary');

// Create an e-waste pickup request
const createEwaste = async (req, res) => {
  const { itemName, category, condition, weight, quantity, location, preferredDate, contactPhone } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!itemName || !category || !condition || !weight || !quantity || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const buildAndSave = async (imageUrl) => {
      const ewaste = new Ewaste({
        user: user._id,
        itemName,
        category,
        weight,
        condition,
        quantity,
        location,
        preferredDate: preferredDate || undefined,
        contactPhone: contactPhone || undefined,
        imageUrl,
        statusHistory: [{ status: 'pending' }],
      });

      await ewaste.save();
      user.recycledItems.push(ewaste._id);
      await user.save();

      return res.status(201).json({ message: 'Pickup request created successfully', ewaste });
    };

    // Image upload is optional
    if (req.file) {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'image_uploads' },
        async (error, response) => {
          if (error) {
            console.error('Error uploading image to Cloudinary:', error);
            return res.status(500).json({ error: 'Error uploading image to Cloudinary' });
          }
          await buildAndSave(response.secure_url);
        }
      );
      stream.end(req.file.buffer);
    } else {
      await buildAndSave(undefined);
    }
  } catch (err) {
    console.error('Error creating e-waste request:', err);
    return res.status(500).json({ error: 'Server error while creating pickup request' });
  }
};

// Get all e-waste requests (e.g. for an admin/collector view)
const getAllEwaste = async (req, res) => {
  try {
    const ewasteItems = await Ewaste.find()
      .populate('user', 'name email')
      .sort('-createdAt');
    res.status(200).json(ewasteItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get one e-waste request by ID
const getEwasteById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }

    const ewaste = await Ewaste.findById(id).populate('user', 'name email');
    if (!ewaste) {
      return res.status(404).json({ error: 'Pickup request not found' });
    }

    res.json(ewaste);
  } catch (error) {
    console.error('Error in getEwasteById:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update request status: pending -> scheduled -> collected (or rejected)
const updateEwasteStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ['pending', 'scheduled', 'collected', 'rejected'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const ewaste = await Ewaste.findById(id);
    if (!ewaste) {
      return res.status(404).json({ error: 'Pickup request not found' });
    }

    ewaste.status = status;
    ewaste.statusHistory.push({ status });
    await ewaste.save();

    res.status(200).json({ message: 'Status updated successfully', ewaste });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a request (only the owner can delete)
const deleteEwaste = async (req, res) => {
  const { id } = req.params;

  try {
    const ewaste = await Ewaste.findById(id);
    if (!ewaste) {
      return res.status(404).json({ error: 'Pickup request not found' });
    }

    if (ewaste.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to delete this request' });
    }

    await Ewaste.findByIdAndDelete(id);
    await User.findByIdAndUpdate(req.user._id, { $pull: { recycledItems: id } });

    res.status(200).json({ message: 'Pickup request deleted successfully' });
  } catch (err) {
    console.error('Error in deleteEwaste:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get the logged-in user's own requests
const getUserPosts = async (req, res) => {
  try {
    const posts = await Ewaste.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error('Error in getUserPosts:', error);
    res.status(500).json({ error: error.message });
  }
};

// Impact statistics for the dashboard
const getImpactStats = async (req, res) => {
  try {
    const allEwaste = await Ewaste.find({});

    const stats = {
      totalEwaste: 0,
      totalCollected: 0,
      requestCount: allEwaste.length,
      collectedCount: 0,
    };

    allEwaste.forEach((item) => {
      const weight = parseFloat(item.weight) || 0;
      stats.totalEwaste += weight;
      if (item.status === 'collected') {
        stats.totalCollected += weight;
        stats.collectedCount++;
      }
    });

    // Approx 1.44 kg CO2 saved per kg of e-waste properly recycled
    stats.co2Saved = stats.totalCollected * 1.44;

    res.json({
      success: true,
      stats: {
        totalEwaste: Math.round(stats.totalEwaste * 100) / 100,
        totalCollected: Math.round(stats.totalCollected * 100) / 100,
        co2Saved: Math.round(stats.co2Saved * 100) / 100,
        requestCount: stats.requestCount,
        collectedCount: stats.collectedCount,
      },
    });
  } catch (error) {
    console.error('Error in getImpactStats:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createEwaste,
  getAllEwaste,
  getEwasteById,
  updateEwasteStatus,
  deleteEwaste,
  getUserPosts,
  getImpactStats,
};
