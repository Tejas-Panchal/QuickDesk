const express = require('express');
const router = express.Router();
const {
  getTickets,
  getTicketStats,
  getTicketById,
  createTicket,
  updateTicket,
  voteTicket,
} = require('../controllers/ticketController');
const { protect } = require('../middleware/authMiddleware');

router.get('/stats', protect, getTicketStats);

router.route('/').get(protect, getTickets).post(protect, createTicket);
router.post('/:id/vote', protect, voteTicket);
router.route('/:id').get(protect, getTicketById).put(protect, updateTicket);

module.exports = router;
