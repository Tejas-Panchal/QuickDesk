import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  Button,
  Box,
  Chip,
  Divider,
  alpha,
} from '@mui/material';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../features/tickets/ticketSlice';
import BackButton from '../components/BackButton';
import { timeAgo, formatDateTime } from '../utils/format';

const getNotificationMeta = (type) => {
  switch (type) {
    case 'ticket_created':
      return { icon: <ConfirmationNumberOutlinedIcon fontSize="small" />, color: '#4f46e5' };
    case 'status_changed':
      return { icon: <SyncAltIcon fontSize="small" />, color: '#d97706' };
    case 'assigned':
      return { icon: <AssignmentIndOutlinedIcon fontSize="small" />, color: '#0284c7' };
    case 'comment_added':
      return { icon: <ChatBubbleOutlineIcon fontSize="small" />, color: '#16a34a' };
    default:
      return { icon: <NotificationsNoneIcon fontSize="small" />, color: '#64748b' };
  }
};

function Notifications() {
  const dispatch = useDispatch();
  const { notifications, unreadCount } = useSelector((state) => state.tickets);

  useEffect(() => {
    dispatch(getNotifications());
  }, [dispatch]);

  return (
    <Container maxWidth="md">
      <BackButton to="/" label="Dashboard" />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<DoneAllIcon />}
          disabled={unreadCount === 0}
          onClick={() => dispatch(markAllNotificationsRead())}
        >
          Mark All Read
        </Button>
      </Box>

      <Paper sx={{ overflow: 'hidden' }}>
        {notifications.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <NotificationsNoneIcon sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              No notifications yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You'll be alerted when tickets are created, assigned, updated, or replied to.
            </Typography>
          </Box>
        ) : (
          notifications.map((note, idx) => {
            const meta = getNotificationMeta(note.type);
            return (
              <Box key={note._id}>
                <Box
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    bgcolor: note.read
                      ? 'transparent'
                      : (theme) => alpha(theme.palette.primary.main, 0.06),
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: alpha(meta.color, 0.12),
                        color: meta.color,
                        flexShrink: 0,
                      }}
                    >
                      {meta.icon}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {!note.read && <Chip label="New" size="small" color="primary" sx={{ height: 18, fontSize: 10 }} />}
                        <Typography variant="body2" fontWeight={note.read ? 400 : 600}>
                          {note.message}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" title={formatDateTime(note.createdAt)}>
                        {timeAgo(note.createdAt)}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                    {note.ticket && (
                      <Button
                        component={Link}
                        to={`/ticket/${note.ticket}`}
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          if (!note.read) dispatch(markNotificationRead(note._id));
                        }}
                      >
                        Open Ticket
                      </Button>
                    )}
                    {!note.read && (
                      <Button
                        size="small"
                        color="inherit"
                        onClick={() => dispatch(markNotificationRead(note._id))}
                      >
                        Mark Read
                      </Button>
                    )}
                  </Box>
                </Box>
                {idx < notifications.length - 1 && <Divider />}
              </Box>
            );
          })
        )}
      </Paper>
    </Container>
  );
}

export default Notifications;
