const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { authenticate, authorize } = require('../middleware/auth');

// @route   POST /api/leaves
// @desc    Apply for leave (Employee only)
// @access  Private - Employee
router.post('/', authenticate, authorize('employee'), async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Validate dates are not in the past
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({ success: false, message: 'Start date cannot be in the past.' });
    }

    if (end < start) {
      return res.status(400).json({ success: false, message: 'End date must be on or after start date.' });
    }

    // Check for overlapping leave requests
    const overlap = await Leave.findOne({
      employee: req.user._id,
      status: { $ne: 'rejected' },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    if (overlap) {
      return res.status(409).json({ success: false, message: 'You already have a leave request overlapping these dates.' });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason
    });

    await leave.populate('employee', 'name email department');

    res.status(201).json({ success: true, message: 'Leave request submitted successfully.', leave });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error while applying for leave.' });
  }
});

// @route   GET /api/leaves/my
// @desc    Get all leaves for logged-in employee
// @access  Private - Employee
router.get('/my', authenticate, authorize('employee'), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { employee: req.user._id };
    if (status) filter.status = status;

    const leaves = await Leave.find(filter)
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Leave.countDocuments(filter);

    res.json({ success: true, leaves, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while fetching leaves.' });
  }
});

// @route   GET /api/leaves
// @desc    Get all leave requests (Employer only)
// @access  Private - Employer
router.get('/', authenticate, authorize('employer'), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const leaves = await Leave.find(filter)
      .populate('employee', 'name email department')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Leave.countDocuments(filter);

    res.json({ success: true, leaves, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while fetching leaves.' });
  }
});

// @route   GET /api/leaves/stats
// @desc    Get leave statistics (Employer only)
// @access  Private - Employer
router.get('/stats', authenticate, authorize('employer'), async (req, res) => {
  try {
    const stats = await Leave.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = { pending: 0, approved: 0, rejected: 0, total: 0 };
    stats.forEach(s => {
      result[s._id] = s.count;
      result.total += s.count;
    });

    res.json({ success: true, stats: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while fetching stats.' });
  }
});

// @route   PATCH /api/leaves/:id/review
// @desc    Approve or reject a leave request (Employer only)
// @access  Private - Employer
router.patch('/:id/review', authenticate, authorize('employer'), async (req, res) => {
  try {
    const { status, reviewNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected.' });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be reviewed.' });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewNote = reviewNote || '';
    await leave.save();

    await leave.populate('employee', 'name email department');
    await leave.populate('reviewedBy', 'name email');

    res.json({ success: true, message: `Leave request ${status} successfully.`, leave });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while reviewing leave.' });
  }
});

// @route   DELETE /api/leaves/:id
// @desc    Cancel/delete a pending leave (Employee only)
// @access  Private - Employee
router.delete('/:id', authenticate, authorize('employee'), async (req, res) => {
  try {
    const leave = await Leave.findOne({ _id: req.params.id, employee: req.user._id });
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leave requests can be cancelled.' });
    }

    await leave.deleteOne();
    res.json({ success: true, message: 'Leave request cancelled successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while cancelling leave.' });
  }
});

module.exports = router;
