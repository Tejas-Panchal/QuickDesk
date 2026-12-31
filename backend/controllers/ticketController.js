const mongoose = require('mongoose');
const Ticket = require('../models/ticketModel');
const User = require('../models/userModel');
const Category = require('../models/categoryModel');
const Notification = require('../models/notificationModel');

const VALID_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const populateTicket = (query) =>
  query
    .populate('user', 'name email role')
    .populate('category', 'name')
    .populate('assignedTo', 'name email role')
    .populate('comments.user', 'name email role')
    .populate('statusHistory.user', 'name email role');

const createNotifications = async (docs) => {
  if (!docs.length) return;
  try {
    await Notification.insertMany(docs, { ordered: false });
  } catch (error) {
    console.error('Notification error:', error.message);
  }
};

const getTickets = async (req, res) => {
  try {
    const isStaff = req.user.role === 'Support Agent' || req.user.role === 'Admin';
    const { status, priority, category, assignedTo, search, scope, sort } = req.query;

    const filter = {};

    if (!isStaff) {
      filter.user = new mongoose.Types.ObjectId(req.user.id);
    } else if (scope === 'mine') {
      filter.$or = [
        { assignedTo: new mongoose.Types.ObjectId(req.user.id) },
        { user: new mongoose.Types.ObjectId(req.user.id) },
      ];
    } else if (scope === 'unassigned') {
      filter.assignedTo = null;
      filter.status = { $ne: 'Closed' };
    } else if (scope === 'created') {
      filter.user = new mongoose.Types.ObjectId(req.user.id);
    }

    if (status && VALID_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && VALID_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = new mongoose.Types.ObjectId(category);
    }

    if (assignedTo === 'unassigned') {
      filter.assignedTo = null;
    } else if (assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)) {
      filter.assignedTo = new mongoose.Types.ObjectId(assignedTo);
    }

    if (typeof search === 'string' && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      const searchClause = [{ subject: rx }, { description: rx }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchClause }];
        delete filter.$or;
      } else {
        filter.$or = searchClause;
      }
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const skip = (page - 1) * limit;

    let tickets;
    const total = await Ticket.countDocuments(filter);

    if (sort === 'most_replied' || sort === 'most_voted') {
      const computedSort =
        sort === 'most_replied'
          ? { replyCount: -1, updatedAt: -1 }
          : { voteScore: -1, updatedAt: -1 };

      const idRows = await Ticket.aggregate([
        { $match: filter },
        {
          $addFields: {
            replyCount: { $size: { $ifNull: ['$comments', []] } },
            voteScore: {
              $subtract: [
                { $size: { $ifNull: ['$upvotes', []] } },
                { $size: { $ifNull: ['$downvotes', []] } },
              ],
            },
          },
        },
        { $sort: computedSort },
        { $skip: skip },
        { $limit: limit },
        { $project: { _id: 1 } },
      ]);

      const ids = idRows.map((r) => r._id);
      const docs = await populateTicket(Ticket.find({ _id: { $in: ids } }));
      const orderMap = new Map(ids.map((id, i) => [id.toString(), i]));
      tickets = docs.sort((a, b) => orderMap.get(a._id.toString()) - orderMap.get(b._id.toString()));
    } else {
      const sortObj = sort === 'updated' ? { updatedAt: -1 } : { createdAt: -1 };
      tickets = await populateTicket(Ticket.find(filter)).sort(sortObj).skip(skip).limit(limit);
    }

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
      statusHistory: [
        {
          user: req.user.id,
          action: 'created',
          to: 'Open',
          createdAt: new Date(),
        },
      ],
    });

    // Notify support staff about new ticket
    const staff = await User.find({
      role: { $in: ['Support Agent', 'Admin'] },
      _id: { $ne: req.user.id },
    }).select('_id');
    await createNotifications(
      staff.map((member) => ({
        user: member._id,
        ticket: ticket._id,
        type: 'ticket_created',
        message: `New ticket created: "${subject}" (${resolvedPriority})`,
      }))
    );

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

    const pendingNotifications = [];

    if (isStaff) {
      if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({ message: 'Invalid ticket status' });
        }
        if (ticket.status !== status) {
          ticket.statusHistory.push({
            user: req.user.id,
            action: 'status_changed',
            from: ticket.status,
            to: status,
            createdAt: new Date(),
          });
          ticket.status = status;
          if (!isOwner) {
            pendingNotifications.push({
              user: ticket.user,
              ticket: ticket._id,
              type: 'status_changed',
              message: `Ticket "${ticket.subject}" status changed to ${status}`,
            });
          }
        }
      }

      if (priority !== undefined) {
        if (!VALID_PRIORITIES.includes(priority)) {
          return res.status(400).json({ message: 'Invalid ticket priority' });
        }
        if (ticket.priority !== priority) {
          ticket.statusHistory.push({
            user: req.user.id,
            action: 'priority_changed',
            from: ticket.priority,
            to: priority,
            createdAt: new Date(),
          });
          ticket.priority = priority;
        }
      }

      if (assignedTo !== undefined) {
        if (assignedTo === null || assignedTo === '') {
          if (ticket.assignedTo) {
            ticket.statusHistory.push({
              user: req.user.id,
              action: 'unassigned',
              createdAt: new Date(),
            });
          }
          ticket.assignedTo = null;
        } else {
          if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({ message: 'Invalid assignee ID' });
          }
          const assignee = await User.findById(assignedTo);
          if (!assignee || assignee.role === 'End User') {
            return res.status(400).json({ message: 'Ticket can only be assigned to a Support Agent or Admin' });
          }
          if (ticket.assignedTo?.toString() !== assignee._id.toString()) {
            ticket.statusHistory.push({
              user: req.user.id,
              action: 'assigned',
              to: assignee.name,
              createdAt: new Date(),
            });
            ticket.assignedTo = assignee._id;
            if (assignee._id.toString() !== req.user.id) {
              pendingNotifications.push({
                user: assignee._id,
                ticket: ticket._id,
                type: 'assigned',
                message: `You were assigned ticket "${ticket.subject}"`,
              });
            }
          }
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

      const recipient = isOwner ? ticket.assignedTo : ticket.user;
      if (recipient && recipient.toString() !== req.user.id) {
        pendingNotifications.push({
          user: recipient,
          ticket: ticket._id,
          type: 'comment_added',
          message: `New reply on "${ticket.subject}" from ${req.user.name}`,
        });
      }
    }

    await ticket.save();
    await createNotifications(pendingNotifications);

    const populatedTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.status(200).json(populatedTicket);
  } catch (error) {
    console.error('Update ticket error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const voteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { value } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ticket ID' });
    }
    if (value !== 'up' && value !== 'down') {
      return res.status(400).json({ message: 'Vote value must be "up" or "down"' });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (ticket.user.toString() !== req.user.id && req.user.role === 'End User') {
      return res.status(403).json({ message: 'User not authorized' });
    }

    const userId = req.user.id;
    const hasUp = ticket.upvotes.some((u) => u.toString() === userId);
    const hasDown = ticket.downvotes.some((u) => u.toString() === userId);

    ticket.upvotes = ticket.upvotes.filter((u) => u.toString() !== userId);
    ticket.downvotes = ticket.downvotes.filter((u) => u.toString() !== userId);

    if (value === 'up' && !hasUp) {
      ticket.upvotes.push(userId);
    } else if (value === 'down' && !hasDown) {
      ticket.downvotes.push(userId);
    }

    await ticket.save();
    const populatedTicket = await populateTicket(Ticket.findById(ticket._id));
    return res.status(200).json(populatedTicket);
  } catch (error) {
    console.error('Vote ticket error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTickets,
  getTicketStats,
  getTicketById,
  createTicket,
  updateTicket,
  voteTicket,
};
