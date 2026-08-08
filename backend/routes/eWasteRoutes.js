const express = require('express');
const {
  createEwaste,
  getAllEwaste,
  getEwasteById,
  updateEwasteStatus,
  deleteEwaste,
  getUserPosts,
  getImpactStats,
} = require('../controllers/eWasteController');
const upload = require('../middleware/upload');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes (specific routes first, before /:id)
router.get('/impact-stats', getImpactStats);
router.get('/user-posts', authMiddleware, getUserPosts);
router.get('/all', getAllEwaste);

// Parameterized routes
router.get('/:id', getEwasteById);
router.post('/create', authMiddleware, upload.single('file'), createEwaste);
router.delete('/:id', authMiddleware, deleteEwaste);
router.patch('/:id/status', authMiddleware, updateEwasteStatus);

module.exports = router;
