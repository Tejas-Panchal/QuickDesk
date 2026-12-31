import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getTicket, getAgents, updateTicket, reset } from '../features/tickets/ticketSlice';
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
} from '@mui/material';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';

const getStatusColor = (status) => {
  switch (status) {
    case 'Open':
      return 'success';
    case 'In Progress':
      return 'warning';
    case 'Resolved':
      return 'info';
    case 'Closed':
      return 'default';
    default:
      return 'default';
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Urgent':
      return 'error';
    case 'High':
      return 'warning';
    case 'Medium':
      return 'primary';
    case 'Low':
      return 'default';
    default:
      return 'default';
  }
};

function Ticket() {
  const { ticket, agents, isLoading, isError, message } = useSelector((state) => state.tickets);
  const { user } = useSelector((state) => state.auth);
  const [commentText, setCommentText] = useState('');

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

  const onAssignChange = (assigneeId) => {
    dispatch(updateTicket({ ticketId, updateData: { assignedTo: assigneeId || null } }))
      .unwrap()
      .then(() => toast.success(assigneeId ? 'Ticket assignee updated' : 'Ticket unassigned'))
      .catch(toast.error);
  };

  const onStatusChange = (newStatus) => {
    dispatch(updateTicket({ ticketId, updateData: { status: newStatus } }))
      .unwrap()
      .then(() => toast.success('Status updated'))
      .catch(toast.error);
  };

  const onPriorityChange = (newPriority) => {
    dispatch(updateTicket({ ticketId, updateData: { priority: newPriority } }))
      .unwrap()
      .then(() => toast.success('Priority updated'))
      .catch(toast.error);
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
        toast.success('Comment added');
      })
      .catch(toast.error);
  };

  if (isLoading) {
    return <Spinner />;
  }

  if (isError) {
    return (
      <Container maxWidth="md">
        <BackButton />
        <Typography variant="h5" color="error">
          {message || 'Something went wrong'}
        </Typography>
      </Container>
    );
  }

  if (!ticket || !ticket._id) {
    return <Spinner />;
  }

  const comments = Array.isArray(ticket.comments) ? ticket.comments : [];

  return (
    <Container maxWidth="md" sx={{ pb: 6 }}>
      <BackButton />
      <Card>
        <CardContent>
          {isStaff && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                mb: 2.5,
              }}
            >
              <FormControl sx={{ minWidth: 190 }} size="small">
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

              <FormControl sx={{ minWidth: 140 }} size="small">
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

              <FormControl sx={{ minWidth: 150 }} size="small">
                <InputLabel id="status-select-label">Status</InputLabel>
                <Select
                  labelId="status-select-label"
                  value={ticket.status}
                  label="Status"
                  onChange={(e) => onStatusChange(e.target.value)}
                >
                  <MenuItem value="Open">Open</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Resolved">Resolved</MenuItem>
                  <MenuItem value="Closed">Closed</MenuItem>
                </Select>
              </FormControl>

              {!ticket.assignedTo && ticket.status !== 'Closed' && (
                <Button variant="outlined" size="small" onClick={() => onAssignChange(user._id)}>
                  Assign to Me
                </Button>
              )}
            </Box>
          )}

          <Typography variant="h5" component="h1" gutterBottom>
            Ticket Details
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Ticket ID: {ticket._id}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Date Submitted: {new Date(ticket.createdAt).toLocaleString('en-US')}
          </Typography>
          {ticket.user?.name && (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Submitted By: {ticket.user.name} ({ticket.user.email})
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Assigned To: {ticket.assignedTo?.name || 'Unassigned'}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip label={ticket.status} color={getStatusColor(ticket.status)} size="small" />
            {ticket.priority && (
              <Chip
                label={ticket.priority}
                color={getPriorityColor(ticket.priority)}
                size="small"
                variant="outlined"
              />
            )}
            {ticket.category?.name && (
              <Chip label={ticket.category.name} variant="outlined" size="small" />
            )}
          </Box>

          <Typography variant="h6" gutterBottom>
            {ticket.subject}
          </Typography>
          <Typography
            variant="body1"
            sx={{ whiteSpace: 'pre-wrap', bgcolor: 'grey.100', p: 2, borderRadius: 1 }}
          >
            {ticket.description}
          </Typography>

          {ticket.attachments && ticket.attachments.length > 0 && (
            <Box mt={3}>
              <Typography variant="h6" gutterBottom>
                Attachments
              </Typography>
              {ticket.attachments.map((url, index) => (
                <Box key={index} my={1}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={url}
                      alt={`Attachment ${index + 1}`}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '400px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                      }}
                    />
                  </a>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Box mt={4}>
        <Typography variant="h5" gutterBottom>
          Conversation History
        </Typography>
        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No comments yet.
          </Typography>
        ) : (
          comments.map((comment) => {
            const authorId = comment.user?._id || comment.user;
            const isOwn = authorId === user?._id;
            const authorName = isOwn ? 'You' : comment.user?.name || 'Support';
            const authorRole = comment.user?.role && !isOwn ? ` (${comment.user.role})` : '';

            return (
              <Card
                key={comment._id}
                sx={{
                  mb: 2,
                  bgcolor: isOwn ? '#e3f2fd' : 'grey.100',
                }}
              >
                <CardContent>
                  <Typography variant="subtitle2" gutterBottom>
                    {authorName}
                    {authorRole} · {new Date(comment.createdAt).toLocaleString('en-US')}
                  </Typography>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {comment.text}
                  </Typography>
                </CardContent>
              </Card>
            );
          })
        )}
      </Box>

      {ticket.status !== 'Closed' && (
        <Box mt={4} component="form" onSubmit={onCommentSubmit}>
          <Typography variant="h6" gutterBottom>
            Add a Comment
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Type your comment here..."
          />
          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 2 }}
            disabled={!commentText.trim()}
          >
            Submit Comment
          </Button>
        </Box>
      )}

      {isStaff && ticket.status !== 'Closed' && (
        <Button
          onClick={onTicketClose}
          variant="contained"
          color="error"
          sx={{ mt: 4, width: '100%' }}
        >
          Close Ticket
        </Button>
      )}
    </Container>
  );
}

export default Ticket;
