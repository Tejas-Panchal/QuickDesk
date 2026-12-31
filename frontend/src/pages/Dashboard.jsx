import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Box, Button, Typography, Container, Grid, Paper } from '@mui/material';
import AddTicketIcon from '@mui/icons-material/PostAdd';
import ViewTicketsIcon from '@mui/icons-material/ListAlt';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GroupIcon from '@mui/icons-material/Group';
import { getTicketStats } from '../features/tickets/ticketSlice';

function StatCard({ label, value, color = 'text.primary' }) {
  return (
    <Grid size={{ xs: 6, sm: 4, md: 2.4 }}>
      <Paper sx={{ p: 2, textAlign: 'center' }} variant="outlined">
        <Typography variant="h4" fontWeight={700} color={color}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      </Paper>
    </Grid>
  );
}

function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { stats } = useSelector((state) => state.tickets);
  const role = user?.role;

  useEffect(() => {
    if (user?.token) {
      dispatch(getTicketStats());
    }
  }, [dispatch, user?.token]);

  return (
    <Container component="main" maxWidth="md" sx={{ pb: 6 }}>
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h4" gutterBottom>
          Welcome, {user?.name}
        </Typography>
        <Typography component="p" variant="h6" color="text.secondary">
          Role: <strong>{role}</strong>
        </Typography>

        {stats && (
          <Grid container spacing={2} sx={{ mt: 3, width: '100%' }}>
            <StatCard label="Total Tickets" value={stats.total} />
            <StatCard label="Open" value={stats.byStatus?.Open || 0} color="success.main" />
            <StatCard
              label="In Progress"
              value={stats.byStatus?.['In Progress'] || 0}
              color="warning.main"
            />
            <StatCard
              label="Resolved"
              value={stats.byStatus?.Resolved || 0}
              color="info.main"
            />
            <StatCard
              label={role === 'End User' ? 'Closed' : 'Unassigned'}
              value={role === 'End User' ? stats.byStatus?.Closed || 0 : stats.unassigned}
              color={role === 'End User' ? 'text.secondary' : 'error.main'}
            />
          </Grid>
        )}

        <Box
          sx={{
            mt: 5,
            width: '100%',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 3,
          }}
        >
          {role === 'End User' ? (
            <>
              <Button
                component={Link}
                to="/new-ticket"
                variant="contained"
                size="large"
                startIcon={<AddTicketIcon />}
                sx={{ py: 2, px: 4 }}
              >
                Create New Ticket
              </Button>
              <Button
                component={Link}
                to="/tickets"
                variant="outlined"
                size="large"
                startIcon={<ViewTicketsIcon />}
                sx={{ py: 2, px: 4 }}
              >
                View My Tickets
              </Button>
            </>
          ) : (
            <>
              <Button
                component={Link}
                to="/tickets"
                variant="contained"
                size="large"
                startIcon={<ViewTicketsIcon />}
                sx={{ py: 2, px: 4 }}
              >
                View All Tickets
              </Button>

              {role === 'Admin' && (
                <>
                  <Button
                    component={Link}
                    to="/admin/users"
                    variant="outlined"
                    size="large"
                    startIcon={<GroupIcon />}
                    sx={{ py: 2, px: 4 }}
                  >
                    Manage Users
                  </Button>
                  <Button
                    component={Link}
                    to="/admin/categories"
                    variant="outlined"
                    size="large"
                    startIcon={<AdminPanelSettingsIcon />}
                    sx={{ py: 2, px: 4 }}
                  >
                    Manage Categories
                  </Button>
                </>
              )}
            </>
          )}
        </Box>
      </Box>
    </Container>
  );
}

export default Dashboard;
