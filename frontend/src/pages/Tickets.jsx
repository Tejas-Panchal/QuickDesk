import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getTickets, getCategories, reset } from '../features/tickets/ticketSlice';
import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Paper,
  Tabs,
  Tab,
  InputAdornment,
  ToggleButtonGroup,
  ToggleButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import BackButton from '../components/BackButton';
import TicketItem from '../components/TicketItem';
import Spinner from '../components/Spinner';
import { useColorMode } from '../context/ThemeContext';
import { getStatusBadgeSx, getPriorityBadgeSx } from '../theme';
import { timeAgo, formatDateTime, getInitials, shortId } from '../utils/format';

function Tickets() {
  const { tickets, pagination, categories, isLoading, isError, message } = useSelector(
    (state) => state.tickets
  );
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const { mode } = useColorMode();

  const isStaff = user?.role === 'Support Agent' || user?.role === 'Admin';

  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState('recent');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    dispatch(getCategories());
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = { page, limit: viewMode === 'table' ? 12 : 9, sort };
      if (isStaff && scope !== 'all') params.scope = scope;
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (category) params.category = category;
      dispatch(getTickets(params));
    }, 200);

    return () => clearTimeout(timer);
  }, [dispatch, isStaff, scope, sort, search, status, priority, category, page, viewMode]);

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
    }
  }, [isError, message]);

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategory('');
    setSort('recent');
    setScope('all');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || status || priority || category || sort !== 'recent' || scope !== 'all'
  );

  return (
    <Container maxWidth="lg">
      <BackButton to="/" label="Dashboard" />

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            {isStaff ? 'Support Ticket Queues' : 'My Tickets'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {pagination.total} ticket{pagination.total === 1 ? '' : 's'} matching current view
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <ToggleButtonGroup
            size="small"
            value={viewMode}
            exclusive
            onChange={(_, val) => {
              if (val) {
                setViewMode(val);
                setPage(1);
              }
            }}
            aria-label="View layout"
          >
            <ToggleButton value="grid" aria-label="Grid view">
              <GridViewIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="table" aria-label="Table view">
              <ViewListIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>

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

      {isStaff && (
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2.5 }}>
          <Tabs
            value={scope}
            onChange={(_, value) => {
              setScope(value);
              setPage(1);
            }}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="All Tickets" value="all" />
            <Tab label="My Tickets" value="mine" />
            <Tab label="Unassigned" value="unassigned" />
            <Tab label="Created by Me" value="created" />
          </Tabs>
        </Box>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search subject or description..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Resolved">Resolved</MenuItem>
                <MenuItem value="Closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 1.75 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select
                label="Priority"
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                label="Sort By"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="recent">Newest</MenuItem>
                <MenuItem value="updated">Recently Modified</MenuItem>
                <MenuItem value="most_replied">Most Replied</MenuItem>
                <MenuItem value="most_voted">Most Voted</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 1.25 }}>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<FilterAltOffIcon fontSize="small" />}
              disabled={!hasActiveFilters}
              onClick={handleClearFilters}
              sx={{ height: 40 }}
            >
              Reset
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {isLoading ? (
        <Spinner />
      ) : tickets.length === 0 ? (
        <Paper sx={{ textAlign: 'center', py: 8, px: 3 }}>
          <Typography variant="h6" gutterBottom>
            {hasActiveFilters ? 'No tickets match your filters' : 'No tickets yet'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {hasActiveFilters
              ? 'Try adjusting your search keywords or clearing some filters.'
              : 'Create your first support ticket and our team will jump on it.'}
          </Typography>
          {hasActiveFilters ? (
            <Button variant="outlined" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          ) : (
            <Button component={Link} to="/new-ticket" variant="contained">
              Create Your First Ticket
            </Button>
          )}
        </Paper>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <Grid container spacing={2}>
              {tickets.map((ticket) => (
                <TicketItem key={ticket._id} ticket={ticket} />
              ))}
            </Grid>
          ) : (
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 720 }} aria-label="tickets table">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Assignee</TableCell>
                    <TableCell align="center">Activity</TableCell>
                    <TableCell align="right">Updated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tickets.map((t) => {
                    const replyCount = Array.isArray(t.comments) ? t.comments.length : 0;
                    const voteScore =
                      (Array.isArray(t.upvotes) ? t.upvotes.length : 0) -
                      (Array.isArray(t.downvotes) ? t.downvotes.length : 0);
                    return (
                      <TableRow
                        key={t._id}
                        hover
                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                      >
                        <TableCell>
                          <Typography variant="caption" fontWeight={700} color="text.secondary" className="tabular-nums">
                            {shortId(t._id)}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 280 }}>
                          <Typography
                            component={Link}
                            to={`/ticket/${t._id}`}
                            variant="subtitle2"
                            fontWeight={600}
                            noWrap
                            sx={{ display: 'block', '&:hover': { color: 'primary.main' } }}
                          >
                            {t.subject}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={t.status} size="small" sx={getStatusBadgeSx(t.status, mode)} />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={t.priority || 'Medium'}
                            size="small"
                            sx={getPriorityBadgeSx(t.priority || 'Medium', mode)}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {t.category?.name || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                              sx={{
                                width: 22,
                                height: 22,
                                fontSize: 10,
                                bgcolor: t.assignedTo?.name ? 'primary.main' : 'action.disabledBackground',
                                color: t.assignedTo?.name ? '#fff' : 'text.secondary',
                              }}
                            >
                              {t.assignedTo?.name ? getInitials(t.assignedTo.name) : '?'}
                            </Avatar>
                            <Typography variant="caption" noWrap>
                              {t.assignedTo?.name || 'Unassigned'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'inline-flex', gap: 1.25, color: 'text.secondary' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                              <ThumbUpOffAltIcon sx={{ fontSize: 14 }} />
                              <Typography variant="caption" className="tabular-nums">
                                {voteScore}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                              <ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />
                              <Typography variant="caption" className="tabular-nums">
                                {replyCount}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title={formatDateTime(t.updatedAt)}>
                            <Typography variant="caption" color="text.secondary">
                              {timeAgo(t.updatedAt)}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={pagination.totalPages}
                page={page}
                onChange={(_, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
}

export default Tickets;
