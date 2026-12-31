const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/userModel');
const Category = require('./models/categoryModel');
const Ticket = require('./models/ticketModel');

dotenv.config();

async function upsertUser({ name, email, password, role }) {
  let user = await User.findOne({ email });
  if (!user) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    user = await User.create({ name, email, password: hashedPassword, role });
    console.log(`Created user: ${email} (${role})`);
  } else {
    console.log(`User exists: ${email}`);
  }
  return user;
}

async function upsertCategory(name) {
  let cat = await Category.findOne({ name });
  if (!cat) {
    cat = await Category.create({ name });
    console.log(`Created category: ${name}`);
  }
  return cat;
}

async function seed() {
  await connectDB();

  const admin = await upsertUser({
    name: 'QuickDesk Admin',
    email: 'admin@quickdesk.local',
    password: 'Admin@123',
    role: 'Admin',
  });
  const agent = await upsertUser({
    name: 'Riya Support',
    email: 'agent@quickdesk.local',
    password: 'Agent@123',
    role: 'Support Agent',
  });
  const endUser = await upsertUser({
    name: 'Demo Customer',
    email: 'user@quickdesk.local',
    password: 'User@123',
    role: 'End User',
  });

  const tech = await upsertCategory('Technical Support');
  const billing = await upsertCategory('Billing');
  const access = await upsertCategory('Account Access');
  const feature = await upsertCategory('Feature Request');

  const sampleTickets = [
    {
      user: endUser._id,
      subject: 'Unable to reset password via email link',
      description: 'Clicking the password reset link redirects to an expired token error even right after receiving the email.',
      category: access._id,
      status: 'Open',
      priority: 'Urgent',
      assignedTo: null,
      comments: [
        { user: endUser._id, text: 'Tried twice on Chrome and Firefox with the same result.' },
      ],
    },
    {
      user: endUser._id,
      subject: 'Invoice PDF missing GST breakdown',
      description: 'Our accounting team needs the GST tax lines displayed on the monthly downloadable invoice.',
      category: billing._id,
      status: 'In Progress',
      priority: 'High',
      assignedTo: agent._id,
      comments: [
        { user: agent._id, text: 'Looking into the invoice template generator now. Will share an update shortly.' },
      ],
    },
    {
      user: endUser._id,
      subject: 'API webhook retries firing duplicate events',
      description: 'When our endpoint responds slowly (>3s), the webhook sender triggers a duplicate POST before timeout.',
      category: tech._id,
      status: 'In Progress',
      priority: 'High',
      assignedTo: admin._id,
      comments: [
        { user: admin._id, text: 'Confirmed timeout window mismatch. Drafting a fix with idempotency keys.' },
      ],
    },
    {
      user: endUser._id,
      subject: 'Add dark mode toggle to dashboard',
      description: 'Support agents spend long shifts on the ticket list; a dark mode option would reduce eye strain.',
      category: feature._id,
      status: 'Open',
      priority: 'Low',
      assignedTo: null,
      comments: [],
    },
    {
      user: endUser._id,
      subject: 'Export ticket report as CSV',
      description: 'Resolved ticket metrics would be useful as a weekly CSV export for our operations standup.',
      category: feature._id,
      status: 'Resolved',
      priority: 'Medium',
      assignedTo: agent._id,
      comments: [
        { user: agent._id, text: 'Added to the upcoming release notes. Marking as resolved for beta access.' },
      ],
    },
    {
      user: endUser._id,
      subject: 'Duplicate charge on March subscription',
      description: 'Card was billed twice for the Pro plan renewal on March 1.',
      category: billing._id,
      status: 'Closed',
      priority: 'Medium',
      assignedTo: agent._id,
      comments: [
        { user: agent._id, text: 'Duplicate authorization refunded. Should reflect within 3–5 business days.' },
        { user: endUser._id, text: 'Confirmed on my statement. Thanks!' },
      ],
    },
  ];

  let createdCount = 0;
  for (const t of sampleTickets) {
    const exists = await Ticket.findOne({ subject: t.subject, user: t.user });
    if (!exists) {
      await Ticket.create(t);
      createdCount += 1;
    }
  }

  console.log(`Seed complete. New tickets created: ${createdCount}`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
