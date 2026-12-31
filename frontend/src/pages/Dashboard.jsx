import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Typography,
  Container,
  Grid,
  Paper,
  Chip,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  alpha,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PersonOffOutlinedIcon from '@mui/icons-material/PersonOffOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { getTicketStats, getTickets } from '../features/tickets/ticketSlice';
import { useColorMode } from '../context/ThemeContext';
import { STATUS_COLORS, PRIORITY_COLORS, getStatusBadgeSx, getPriorityBadgeSx } from '../theme';
import { timeAgo, shortId } from '../utils/format';

function StatCard({ label, value, icon, accent, to }) {
  return (
    <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
      <Paper
        component={to ? Link : 'div'}
        to={to}
        sx={{
          p: 2.25,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          height: '100%',
          transition: 'transform 0.15s ease, border-color 0.15s ease',
          ...(to && {
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: accent,
            },
          }),
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {label}
          </Typography>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(accent, 0.12),
              color: accent,
            }}
          >
            {icon}
          </Box>
        </Box>
        <Typography variant="h4" fontWeight={800} className="tabular-nums">
          {value ?? 0}
        </Typography>
      </Paper>
    </Grid>
  );
}

function ActionCard({ to, icon, title, subtitle, accent }) {
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Paper
        component={Link}
        to={to}
        sx={{
          p: 2.25,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          height: '100%',
          transition: 'transform 0.15s ease, border-color 0.15s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            borderColor: 'primary.main',
          },
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(accent, 0.12),
            color: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={700} noWrap>
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {subtitle}
          </Typography>
        </Box>
        <ArrowForwardIcon fontSize="small" color="action" />
      </Paper>
    </Grid>
  );
}

function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { stats, tickets } = useSelector((state) => state.tickets);
  const { mode } = useColorMode();
  const role = user?.role;
  const isStaff = role === 'Support Agent' || role === 'Admin';

  useEffect(() => {
    if (user?.token) {
      dispatch(getTicketStats());
      dispatch(getTickets({ page: 1, limit: 5, sort: 'updated' }));
    }
  }, [dispatch, user?.token]);

  const total = stats?.total || 0;
  const statusRows = [
    { key: 'Open', count: stats?.byStatus?.Open || 0, color: STATUS_COLORS.Open.dot },
    { key: 'In Progress', count: stats?.byStatus?.['In Progress'] || 0, color: STATUS_COLORS['In Progress'].dot },
    { key: 'Resolved', count: stats?.byStatus?.Resolved || 0, color: STATUS_COLORS.Resolved.dot },
    { key: 'Closed', count: stats?.byStatus?.Closed || 0, color: STATUS_COLORS.Closed.dot },
  ];

  const priorityRows = [
    { key: 'Urgent', count: stats?.byPriority?.Urgent || 0, color: PRIORITY_COLORS.Urgent.accent },
    { key: 'High', count: stats?.byPriority?.High || 0, color: PRIORITY_COLORS.High.accent },
    { key: 'Medium', count: stats?.byPriority?.Medium || 0, color: PRIORITY_COLORS.Medium.accent },
    { key: 'Low', count: stats?.byPriority?.Low || 0, color: PRIORITY_COLORS.Low.accent },
  ];

  return (
    <Container maxWidth="lg">
      {/* Hero greeting */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5, flexWrap: 'wrap' }}>
            <Typography component="h1" variant="h4">
              Welcome back, {user?.name?.split(' ')[0] || user?.name}
            </Typography>
            <Chip label={role} size="small" color="primary" variant="outlined" />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {isStaff
              ? 'Monitor queues, assign incoming requests, and track resolution progress.'
              : 'Track your support requests, reply to agents, and raise new tickets anytime.'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/tickets"
            variant="outlined"
            startIcon={<ConfirmationNumberOutlinedIcon />}
          >
            {isStaff ? 'Open Queues' : 'My Tickets'}
          </Button>
          <Button
            component={Link}
            to="/new-ticket"
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
          >
            New Ticket
          </Button>
        </Box>
      </Box>

      {/* KPI cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <StatCard
          label="Total"
          value={stats?.total || 0}
          icon={<ConfirmationNumberOutlinedIcon fontSize="small" />}
          accent="#4f46e5"
          to="/tickets"
        />
        <StatCard
          label="Open"
          value={stats?.byStatus?.Open || 0}
          icon={<FolderOpenIcon fontSize="small" />}
          accent="#16a34a"
          to="/tickets"
        />
        <StatCard
          label="In Progress"
          value={stats?.byStatus?.['In Progress'] || 0}
          icon={<AutorenewIcon fontSize="small" />}
          accent="#d97706"
          to="/tickets"
        />
        <StatCard
          label="Resolved"
          value={stats?.byStatus?.Resolved || 0}
          icon={<CheckCircleOutlineIcon fontSize="small" />}
          accent="#2563eb"
          to="/tickets"
        />
        <StatCard
          label={isStaff ? 'Unassigned' : 'Closed'}
          value={isStaff ? stats?.unassigned || 0 : stats?.byStatus?.Closed || 0}
          icon={
            isStaff ? (
              <PersonOffOutlinedIcon fontSize="small" />
            ) : (
              <Inventory2OutlinedIcon fontSize="small" />
            )
          }
          accent={isStaff ? '#dc2626' : '#64748b'}
          to="/tickets"
        />
      </Grid>

      <Grid container spacing={3}>
        {/* Recent tickets */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.5, height: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Typography variant="h6">Recent Activity</Typography>
              <Button component={Link} to="/tickets" size="small" endIcon={<ArrowForwardIcon fontSize="small" />}>
                View All
              </Button>
            </Box>
            <Divider sx={{ mb: 1 }} />
            {tickets.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  No tickets yet. Create your first ticket to get started.
                </Typography>
                <Button component={Link} to="/new-ticket" variant="contained" size="small" sx={{ mt: 1 }}>
                  Create Ticket
                </Button>
              </Box>
            ) : (
              <List disablePadding>
                {tickets.slice(0, 5).map((t, idx) => (
                  <ListItemButton
                    key={t._id}
                    component={Link}
                    to={`/ticket/${t._id}`}
                    divider={idx < Math.min(tickets.length, 5) - 1}
                    sx={{ borderRadius: 1.5, px: 1.5, py: 1.25 }}
                  >
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={600} className="tabular-nums">
                            {shortId(t._id)}
                          </Typography>
                          <Typography variant="subtitle2" fontWeight={600} noWrap sx={{ maxWidth: { xs: 200, sm: 340 } }}>
                            {t.subject}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                          <Chip label={t.status} size="small" sx={{ height: 20, fontSize: 11, ...getStatusBadgeSx(t.status, mode) }} />
                          {t.priority && (
                            <Chip label={t.priority} size="small" sx={{ height: 20, fontSize: 11, ...getPriorityBadgeSx(t.priority, mode) }} />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            Updated {timeAgo(t.updatedAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Breakdown + Quick actions */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
            <Paper sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Ticket Breakdown
              </Typography>
              {/* Stacked status bar */}
              <Box
                sx={{
                  display: 'flex',
                  height: 10,
                  borderRadius: 999,
                  overflow: 'hidden',
                  bgcolor: 'action.hover',
                  mb: 2,
                }}
              >
                {total > 0 &&
                  statusRows.map(
                    (row) =>
                      row.count > 0 && (
                        <Box
                          key={row.key}
                          sx={{
                            width: `${(row.count / total) * 100}%`,
                            bgcolor: row.color,
                          }}
                          title={`${row.key}: ${row.count}`}
                        />
                      )
                  )}
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5, mb: 2.5 }}>
                {statusRows.map((row) => (
                  <Box key={row.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: row.color }} />
                    <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }}>
                      {row.key}
                    </Typography>
                    <Typography variant="caption" fontWeight={700} className="tabular-nums">
                      {row.count}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                By Priority
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 1.25 }}>
                {priorityRows.map((row) => {
                  const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                  return (
                    <Box key={row.key}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                        <Typography variant="caption" fontWeight={500}>
                          {row.key}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" className="tabular-nums">
                          {row.count} ({pct}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 6,
                          borderRadius: 999,
                          bgcolor: alpha(row.color, 0.14),
                          '& .MuiLinearProgress-bar': {
                            bgcolor: row.color,
                            borderRadius: 999,
                          },
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Paper>

            <Grid container spacing={2}>
              <ActionCard
                to="/new-ticket"
                icon={<AddCircleOutlineIcon />}
                title="Create Ticket"
                subtitle="Report an issue"
                accent="#4f46e5"
              />
              <ActionCard
                to="/tickets"
                icon={<ConfirmationNumberOutlinedIcon />}
                title={isStaff ? 'Queues' : 'My Tickets'}
                subtitle={isStaff ? 'Filter & assign' : 'Track status'}
                accent="#0284c7"
              />
              {role === 'Admin' && (
                <>
                  <ActionCard
                    to="/admin/users"
                    icon={<GroupOutlinedIcon />}
                    title="Manage Users"
                    subtitle="Roles & access"
                    accent="#7c3aed"
                  />
                  <ActionCard
                    to="/admin/categories"
                    icon={<CategoryOutlinedIcon />}
                    title="Categories"
                    subtitle="Create & rename"
                    accent="#0d9488"
                  />
                </>
              )}
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;
