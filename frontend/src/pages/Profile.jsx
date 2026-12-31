import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  Box,
  Chip,
  Divider,
  Button,
  Avatar,
  Switch,
  FormControlLabel,
} from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import { useColorMode } from '../context/ThemeContext';
import { getInitials } from '../utils/format';
import BackButton from '../components/BackButton';

function Profile() {
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.tickets);
  const { mode, toggleColorMode } = useColorMode();

  return (
    <Container maxWidth="sm">
      <BackButton to="/" label="Dashboard" />
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Profile &amp; Settings
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              fontSize: 20,
              fontWeight: 700,
              bgcolor: 'primary.main',
              color: '#fff',
            }}
          >
            {getInitials(user?.name)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} noWrap>
              {user?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {user?.email}
            </Typography>
            <Chip label={user?.role} color="primary" size="small" sx={{ mt: 0.75 }} />
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="overline" color="text.secondary">
          Role Permissions
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {user?.role === 'Admin' &&
            'Full access to all ticket queues, user role management, and ticket categories.'}
          {user?.role === 'Support Agent' &&
            'Can view all ticket queues, assign/update tickets, post replies, and create tickets.'}
          {user?.role === 'End User' &&
            'Can create tickets, upload attachments, upvote/downvote, and reply on own tickets.'}
        </Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Preferences
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <DarkModeOutlinedIcon color="action" />
            <Box>
              <Typography variant="body2" fontWeight={600}>
                Dark Mode
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Currently using {mode} theme
              </Typography>
            </Box>
          </Box>
          <FormControlLabel
            control={<Switch checked={mode === 'dark'} onChange={toggleColorMode} />}
            label=""
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <NotificationsOutlinedIcon color="action" />
            <Box>
              <Typography variant="body2" fontWeight={600}>
                In-App Notifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
              </Typography>
            </Box>
          </Box>
          <Button component={Link} to="/notifications" size="small" variant="outlined">
            Open Alerts
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default Profile;
