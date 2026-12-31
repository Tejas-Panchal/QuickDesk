import { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getTicket,
  getAgents,
  updateTicket,
  voteTicket,
  reset,
} from '../features/tickets/ticketSlice';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Avatar,
  IconButton,
  Tooltip,
  alpha,
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import ShareIcon from '@mui/icons-material/Share';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SendIcon from '@mui/icons-material/Send';
import HistoryIcon from '@mui/icons-material/History';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import LockIcon from '@mui/icons-material/Lock';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import { useColorMode } from '../context/ThemeContext';
import { getStatusBadgeSx, getPriorityBadgeSx } from '../theme';
import { formatDateTime, getInitials, shortId, timeAgo } from '../utils/format';

const WORKFLOW_STEPS = ['Open', 'In Progress', 'Resolved', 'Closed'];

const CANNED_REPLIES = [
  'Thanks for reaching out — I am looking into this now.',
  'Could you share a screenshot or steps to reproduce?',
  'This has been resolved. Please let us know if anything else comes up!',
];

const describeHistoryEvent = (entry) => {
  const actor = entry.user?.name || 'System';
  switch (entry.action) {
    case 'created':
      return `${actor} created this ticket`;
    case 'status_changed':
      return `${actor} changed status from ${entry.from} to ${entry.to}`;
    case 'priority_changed':
      return `${actor} changed priority from ${entry.from} to ${entry.to}`;
    case 'assigned':
      return `${actor} assigned this ticket to ${entry.to}`;
    case 'unassigned':
      return `${actor} unassigned this ticket`;
    default:
      return `${actor} updated this ticket`;
  }
};

function Ticket() {
  const { ticket, agents, isLoading, isError, message } = useSelector((state) => state.tickets);
  const { user } = useSelector((state) => state.auth);
  const [commentText, setCommentText] = useState('');
  const { mode } = useColorMode();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { ticketId } = useParams();

  const isStaff = user?.role === 'Support Agent' || user?.role === 'Admin';

  useEffect(() => {
    dispatch(getTicket(ticketId));
    if (isStaff) {
      dispatch(getAgents());
    }
    return () => {
      dispatch(reset());
    };
  }, [dispatch, ticketId, isStaff]);

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
    }
  }, [isError, message]);

  const timeline = useMemo(() => {
    const commentItems = (Array.isArray(ticket?.comments) ? ticket.comments : []).map((c) => ({
      kind: 'comment',
      id: `c-${c._id}`,
      createdAt: c.createdAt,
      data: c,
    }));
    const historyItems = (Array.isArray(ticket?.statusHistory) ? ticket.statusHistory : []).map(
      (h, idx) => ({
        kind: 'event',
        id: `h-${h._id || idx}`,
        createdAt: h.createdAt,
        data: h,
      })
    );
    return [...commentItems, ...historyItems].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
  }, [ticket]);

  const onAssignChange = (assigneeId) => {
    dispatch(updateTicket({ ticketId, updateData: { assignedTo: assigneeId || null } }))
      .unwrap()
      .then(() => toast.success(assigneeId ? 'Ticket assignee updated' : 'Ticket unassigned'))
      .catch(toast.error);
  };

  const onStatusChange = (newStatus) => {
    dispatch(updateTicket({ ticketId, updateData: { status: newStatus } }))
      .unwrap()
      .then(() => toast.success(`Status updated to ${newStatus}`))
      .catch(toast.error);
  };

  const onPriorityChange = (newPriority) => {
    dispatch(updateTicket({ ticketId, updateData: { priority: newPriority } }))
      .unwrap()
      .then(() => toast.success(`Priority updated to ${newPriority}`))
      .catch(toast.error);
  };

  const onVote = (value) => {
    dispatch(voteTicket({ ticketId, value })).unwrap().catch(toast.error);
  };

  const copyText = (text, label) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => toast.success(`${label} copied`))
        .catch(() => toast.info(text));
    } else {
      toast.info(text);
    }
  };

  const onTicketClose = () => {
    dispatch(updateTicket({ ticketId, updateData: { status: 'Closed' } }))
      .unwrap()
      .then(() => {
        toast.success('Ticket closed');
        navigate('/tickets');
      })
      .catch(toast.error);
  };

  const onCommentSubmit = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      toast.error('Comment cannot be empty');
      return;
    }

    dispatch(updateTicket({ ticketId, updateData: { comment: trimmed } }))
      .unwrap()
      .then(() => {
        setCommentText('');
        toast.success('Reply posted');
      })
      .catch(toast.error);
  };

  if (isLoading) {
    return <Spinner />;
  }

  if (isError) {
    return (
      <Container maxWidth="md">
        <BackButton to="/tickets" label="Back to Tickets" />
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            {message || 'Something went wrong'}
          </Typography>
        </Paper>
      </Container>
    );
  }

  if (!ticket || !ticket._id) {
    return <Spinner />;
  }

  const comments = Array.isArray(ticket.comments) ? ticket.comments : [];
  const upvotes = Array.isArray(ticket.upvotes) ? ticket.upvotes : [];
  const downvotes = Array.isArray(ticket.downvotes) ? ticket.downvotes : [];
  const hasUpvoted = upvotes.some((id) => (id?._id || id) === user?._id);
  const hasDownvoted = downvotes.some((id) => (id?._id || id) === user?._id);
  const voteScore = upvotes.length - downvotes.length;
  const activeStep = Math.max(0, WORKFLOW_STEPS.indexOf(ticket.status));

  return (
    <Container maxWidth="lg">
      <BackButton to="/tickets" label="Back to Tickets" />

      {/* Workflow stepper */}
      <Paper sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" className="tabular-nums">
              {shortId(ticket._id)}
            </Typography>
            <Tooltip title="Copy ticket ID">
              <IconButton size="small" onClick={() => copyText(ticket._id, 'Ticket ID')}>
                <ContentCopyIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
            <Chip label={ticket.status} size="small" sx={getStatusBadgeSx(ticket.status, mode)} />
            {ticket.priority && (
              <Chip
                label={ticket.priority}
                size="small"
                sx={getPriorityBadgeSx(ticket.priority, mode)}
              />
            )}
            {ticket.category?.name && (
              <Chip label={ticket.category.name} variant="outlined" size="small" />
            )}
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ShareIcon fontSize="small" />}
            onClick={() => copyText(window.location.href, 'Ticket link')}
          >
            Share Link
          </Button>
        </Box>

        <Stepper activeStep={activeStep} alternativeLabel>
          {WORKFLOW_STEPS.map((label) => (
            <Step key={label} completed={WORKFLOW_STEPS.indexOf(label) <= activeStep && ticket.status === 'Closed' ? true : WORKFLOW_STEPS.indexOf(label) < activeStep}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      <Grid container spacing={3}>
        {/* Main content column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant="h5" component="h1" gutterBottom>
                {ticket.subject}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Opened by <strong>{ticket.user?.name || 'User'}</strong> ·{' '}
                {formatDateTime(ticket.createdAt)} ({timeAgo(ticket.createdAt)})
              </Typography>

              <Box
                sx={{
                  whiteSpace: 'pre-wrap',
                  p: 2,
                  borderRadius: 2,
                  bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                  border: '1px solid',
                  borderColor: 'divider',
                  lineHeight: 1.65,
                }}
              >
                <Typography variant="body1" component="div" sx={{ whiteSpace: 'pre-wrap' }}>
                  {ticket.description}
                </Typography>
              </Box>

              {ticket.attachments && ticket.attachments.length > 0 && (
                <Box mt={3}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Attachments ({ticket.attachments.length})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                    {ticket.attachments.map((url, index) => (
                      <Box
                        key={index}
                        component="a"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'block',
                          borderRadius: 2,
                          overflow: 'hidden',
                          border: '1px solid',
                          borderColor: 'divider',
                          maxWidth: 260,
                        }}
                      >
                        <img
                          src={url}
                          alt={`Attachment ${index + 1}`}
                          style={{
                            display: 'block',
                            width: '100%',
                            maxHeight: 200,
                            objectFit: 'cover',
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            Conversation &amp; Activity
            <Chip label={comments.length} size="small" />
          </Typography>

          <Box sx={{ position: 'relative', pl: 3.5, mb: 3 }}>
            <Box
              sx={{
                position: 'absolute',
                left: 11,
                top: 8,
                bottom: 8,
                width: 2,
                bgcolor: 'divider',
              }}
            />

            {timeline.length === 0 ? (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No replies or activity yet.
                </Typography>
              </Paper>
            ) : (
              timeline.map((item) => {
                if (item.kind === 'event') {
                  return (
                    <Box key={item.id} sx={{ position: 'relative', mb: 2 }}>
                      <Box
                        sx={{
                          position: 'absolute',
                          left: -26,
                          top: 3,
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          bgcolor: 'background.paper',
                          border: '2px solid',
                          borderColor: 'divider',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'text.secondary',
                        }}
                      >
                        <HistoryIcon sx={{ fontSize: 12 }} />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {describeHistoryEvent(item.data)} · {timeAgo(item.createdAt)}
                      </Typography>
                    </Box>
                  );
                }

                const comment = item.data;
                const authorId = comment.user?._id || comment.user;
                const isOwn = authorId === user?._id;
                const isAuthorStaff =
                  comment.user?.role === 'Support Agent' || comment.user?.role === 'Admin';
                const authorName = isOwn ? 'You' : comment.user?.name || 'Support';

                return (
                  <Box key={item.id} sx={{ position: 'relative', mb: 2 }}>
                    <Avatar
                      sx={{
                        position: 'absolute',
                        left: -32,
                        top: 2,
                        width: 28,
                        height: 28,
                        fontSize: 11,
                        fontWeight: 700,
                        bgcolor: isAuthorStaff ? 'primary.main' : 'secondary.main',
                        color: '#fff',
                        border: '2px solid',
                        borderColor: 'background.default',
                      }}
                    >
                      {getInitials(comment.user?.name || authorName)}
                    </Avatar>
                    <Paper
                      sx={{
                        p: 2,
                        bgcolor: isOwn
                          ? (theme) => alpha(theme.palette.primary.main, mode === 'dark' ? 0.14 : 0.06)
                          : 'background.paper',
                        borderColor: isOwn
                          ? (theme) => alpha(theme.palette.primary.main, 0.3)
                          : 'divider',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 1,
                          mb: 0.75,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {authorName}
                          </Typography>
                          {comment.user?.role && !isOwn && (
                            <Chip
                              label={comment.user.role}
                              size="small"
                              color={isAuthorStaff ? 'primary' : 'default'}
                              variant="outlined"
                              sx={{ height: 18, fontSize: 10 }}
                            />
                          )}
                        </Box>
                        <Tooltip title={formatDateTime(comment.createdAt)}>
                          <Typography variant="caption" color="text.secondary">
                            {timeAgo(comment.createdAt)}
                          </Typography>
                        </Tooltip>
                      </Box>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                        {comment.text}
                      </Typography>
                    </Paper>
                  </Box>
                );
              })
            )}
          </Box>

          {/* Reply composer */}
          {ticket.status !== 'Closed' ? (
            <Paper component="form" onSubmit={onCommentSubmit} sx={{ p: 2.5 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Add a Reply
              </Typography>
              {isStaff && (
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1.5 }}>
                  {CANNED_REPLIES.map((snippet, i) => (
                    <Chip
                      key={i}
                      label={snippet.length > 34 ? `${snippet.slice(0, 34)}…` : snippet}
                      size="small"
                      variant="outlined"
                      onClick={() => setCommentText(snippet)}
                    />
                  ))}
                </Box>
              )}
              <TextField
                fullWidth
                multiline
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a helpful update or reply..."
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
                <Button
                  type="submit"
                  variant="contained"
                  endIcon={<SendIcon fontSize="small" />}
                  disabled={!commentText.trim()}
                >
                  Post Reply
                </Button>
              </Box>
            </Paper>
          ) : (
            <Paper sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
              <LockIcon fontSize="small" />
              <Typography variant="body2">
                This ticket is closed. Comments are disabled.
              </Typography>
            </Paper>
          )}
        </Grid>

        {/* Sidebar column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, position: { lg: 'sticky' }, top: { lg: 84 } }}>
            {isStaff && (
              <Paper sx={{ p: 2.5 }}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  Manage Ticket
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="assignee-select-label">Assignee</InputLabel>
                    <Select
                      labelId="assignee-select-label"
                      value={ticket.assignedTo?._id || ''}
                      label="Assignee"
                      onChange={(e) => onAssignChange(e.target.value)}
                    >
                      <MenuItem value="">Unassigned</MenuItem>
                      {agents.map((agent) => (
                        <MenuItem key={agent._id} value={agent._id}>
                          {agent.name} ({agent.role})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {!ticket.assignedTo && ticket.status !== 'Closed' && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<AssignmentIndIcon />}
                      onClick={() => onAssignChange(user._id)}
                    >
                      Assign to Me
                    </Button>
                  )}

                  <FormControl fullWidth size="small">
                    <InputLabel id="status-select-label">Status</InputLabel>
                    <Select
                      labelId="status-select-label"
                      value={ticket.status}
                      label="Status"
                      onChange={(e) => onStatusChange(e.target.value)}
                    >
                      {WORKFLOW_STEPS.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small">
                    <InputLabel id="priority-select-label">Priority</InputLabel>
                    <Select
                      labelId="priority-select-label"
                      value={ticket.priority || 'Medium'}
                      label="Priority"
                      onChange={(e) => onPriorityChange(e.target.value)}
                    >
                      <MenuItem value="Low">Low</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                      <MenuItem value="Urgent">Urgent</MenuItem>
                    </Select>
                  </FormControl>

                  {ticket.status !== 'Closed' && (
                    <Button onClick={onTicketClose} variant="outlined" color="error" size="small">
                      Close Ticket
                    </Button>
                  )}
                </Box>
              </Paper>
            )}

            <Paper sx={{ p: 2.5 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Community Vote
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                Net score: <strong className="tabular-nums">{voteScore}</strong>
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  fullWidth
                  size="small"
                  variant={hasUpvoted ? 'contained' : 'outlined'}
                  color="success"
                  startIcon={<ThumbUpIcon />}
                  onClick={() => onVote('up')}
                >
                  {upvotes.length}
                </Button>
                <Button
                  fullWidth
                  size="small"
                  variant={hasDownvoted ? 'contained' : 'outlined'}
                  color="error"
                  startIcon={<ThumbDownIcon />}
                  onClick={() => onVote('down')}
                >
                  {downvotes.length}
                </Button>
              </Box>
            </Paper>

            <Paper sx={{ p: 2.5 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Details
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Submitted By
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {ticket.user?.name || '—'}
                  </Typography>
                  {ticket.user?.email && (
                    <Typography variant="caption" color="text.secondary">
                      {ticket.user.email}
                    </Typography>
                  )}
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Assigned To
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {ticket.assignedTo?.name || 'Unassigned'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Created
                  </Typography>
                  <Typography variant="body2">{formatDateTime(ticket.createdAt)}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Last Updated
                  </Typography>
                  <Typography variant="body2">{formatDateTime(ticket.updatedAt)}</Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Ticket;
