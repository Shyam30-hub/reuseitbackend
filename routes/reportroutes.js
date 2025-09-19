const express = require('express');
const Report = require('../models/reportmodel');
const authenticate = require('../middleware/authmiddleware');
const router = express.Router();

// ➤ Submit Report (by any user)
router.post('/submit', authenticate, async (req, res) => {
  const reporterId = req.user.id;
  const { reportedUserId, reportedProductId, reason } = req.body;

  if (!reason || (!reportedUserId && !reportedProductId)) {
    return res.status(400).json({ message: 'Provide reason and either reportedUserId or reportedProductId' });
  }

  try {
    const report = await Report.submitReport({
      reporterId,
      reportedUserId: reportedUserId || null,
      reportedProductId: reportedProductId || null,
      reason
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Admin: List all reports
router.get('/all', authenticate, async (req, res) => {
  try {
    const reports = await Report.getAllReports();
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Admin: Resolve a report
router.patch('/resolve/:reportId', authenticate, async (req, res) => {
  const { reportId } = req.params;

  try {
    const updatedReport = await Report.resolveReport(reportId);
    res.json({ success: true, report: updatedReport });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
