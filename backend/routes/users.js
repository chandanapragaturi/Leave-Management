const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

// @route   GET /api/users/employees
// @desc    Get all employees (Employer only)
// @access  Private - Employer
router.get('/employees', authenticate, authorize('employer'), async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password').sort({ name: 1 });
    res.json({ success: true, employees });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while fetching employees.' });
  }
});

module.exports = router;
