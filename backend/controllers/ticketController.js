const mongoose = require('mongoose');
const Ticket = require('../models/ticketModel');
const User = require('../models/userModel');
const Category = require('../models/categoryModel');

const VALID_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const populateTicket = (query) =>
  query
    .populate('user', 'name email role')
    .populate('category', 'name')
    .populate('assignedTo', 'name email role')
    .populate('comments.user', 'name email role');

const getTickets = async (req, res) => {
  try {
    const isStaff = req.user.role === 'Support Agent' || req.user.role === 'Admin';
    const filter = isStaff ? {} : { user: req.user.id };

    const { status, priority, category, assignedTo, search } = req.query;

    if (status && VALID_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && VALID_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    }

    if (assignedTo === 'unassigned') {
      filter.assignedTo = null;
    } else if (assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)) {
      filter.assignedTo = assignedTo;
    }

    if (typeof search === 'string' && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ subject: rx }, { description: rx }];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const skip = (page - 1) * limit;

    const [tickets, total] = await Promise.all([
      populateTicket(Ticket.find(filter))
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(filter),
    ]);

    return res.status(200).json({
      tickets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error('Get tickets error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const getTicketStats = async (req, res) => {
  try {
    const isStaff = req.user.role === 'Support Agent' || req.user.role === 'Admin';
    const matchStage = isStaff
      ? {}
      : { user: new mongoose.Types.ObjectId(req.user.id) };

    const [result] = await Ticket.aggregate([
      { $match: matchStage },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
          unassigned: [
            { $match: { assignedTo: null, status: { $ne: 'Closed' } } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const toMap = (rows, keys) => {
      const map = Object.fromEntries(keys.map((k) => [k, 0]));
      for (const row of rows || []) {
        if (row._id in map) map[row._id] = row.count;
      }
      return map;
    };

    return res.status(200).json({
      total: result?.total?.[0]?.count || 0,
      unassigned: result?.unassigned?.[0]?.count || 0,
      byStatus: toMap(result?.byStatus, VALID_STATUSES),
      byPriority: toMap(result?.byPriority, VALID_PRIORITIES),
    });
  } catch (error) {
    console.error('Get ticket stats error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ticket ID' });
    }

    const ticket = await populateTicket(Ticket.findById(id));
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (ticket.user._id.toString() !== req.user.id && req.user.role === 'End User') {
      return res.status(403).json({ message: 'User not authorized' });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    console.error('Get ticket error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const createTicket = async (req, res) => {
  try {
    const subject = typeof req.body.subject === 'string' ? req.body.subject.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const { category, priority } = req.body;
    const rawAttachments = req.body.attachments;

    if (!subject || !description || !category) {
      return res.status(400).json({ message: 'Please include subject, description, and category' });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const resolvedPriority =
      priority && VALID_PRIORITIES.includes(priority) ? priority : 'Medium';

    const attachments = Array.isArray(rawAttachments)
      ? rawAttachments.filter((url) => typeof url === 'string' && url.trim().length > 0)
      : [];

    const ticket = await Ticket.create({
      user: req.user.id,
      subject,
      description,
      category,
      priority: resolvedPriority,
      attachments,
    });

    const populatedTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.status(201).json(populatedTicket);
  } catch (error) {
    console.error('Create ticket error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ticket ID' });
    }

    const { status, priority, assignedTo } = req.body;
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : undefined;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const isStaff = req.user.role === 'Support Agent' || req.user.role === 'Admin';
    const isOwner = ticket.user.toString() === req.user.id;

    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'User not authorized' });
    }

    if (isStaff) {
      if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({ message: 'Invalid ticket status' });
        }
        ticket.status = status;
      }

      if (priority !== undefined) {
        if (!VALID_PRIORITIES.includes(priority)) {
          return res.status(400).json({ message: 'Invalid ticket priority' });
        }
        ticket.priority = priority;
      }

      if (assignedTo !== undefined) {
        if (assignedTo === null || assignedTo === '') {
          ticket.assignedTo = null;
        } else {
          if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({ message: 'Invalid assignee ID' });
          }
          const assignee = await User.findById(assignedTo);
          if (!assignee || assignee.role === 'End User') {
            return res.status(400).json({ message: 'Ticket can only be assigned to a Support Agent or Admin' });
          }
          ticket.assignedTo = assignee._id;
        }
      }
    } else if (status !== undefined || priority !== undefined || assignedTo !== undefined) {
      return res.status(403).json({ message: 'Not authorized to change status, priority, or assignment' });
    }

    if (req.body.comment !== undefined) {
      if (!comment) {
        return res.status(400).json({ message: 'Comment cannot be empty' });
      }
      ticket.comments.push({
        user: req.user.id,
        text: comment,
        createdAt: new Date(),
      });
    }

    await ticket.save();
    const populatedTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.status(200).json(populatedTicket);
  } catch (error) {
    console.error('Update ticket error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTickets,
  getTicketStats,
  getTicketById,
  createTicket,
  updateTicket,
};
