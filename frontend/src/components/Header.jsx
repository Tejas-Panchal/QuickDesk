import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../features/auth/authSlice';
import { getNotifications } from '../features/tickets/ticketSlice';
import { useColorMode } from '../context/ThemeContext';
import { getInitials } from '../utils/format';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Badge,
  Tooltip,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Typography,
  Container,
  Chip,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  alpha,
} from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import MenuIcon from '@mui/icons-material/Menu';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.tickets);
  const { mode, toggleColorMode } = useColorMode();

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (user?.token) {
      dispatch(getNotifications());
    }
  }, [dispatch, user?.token]);

  const onLogout = () => {
    setAnchorEl(null);
    setMobileOpen(false);
    dispatch(logout());
    dispatch(reset());
    navigate('/login');
  };

  const isAdmin = user?.role === 'Admin';
  const navItems = user
    ? [
        { label: 'Dashboard', to: '/', icon: <DashboardOutlinedIcon fontSize="small" /> },
        { label: 'Tickets', to: '/tickets', icon: <ConfirmationNumberOutlinedIcon fontSize="small" /> },
        ...(isAdmin
          ? [
              { label: 'Users', to: '/admin/users', icon: <GroupOutlinedIcon fontSize="small" /> },
              { label: 'Categories', to: '/admin/categories', icon: <CategoryOutlinedIcon fontSize="small" /> },
            ]
          : []),
      ]
    : [];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        color="default"
        sx={{
          bgcolor: (theme) => alpha(theme.palette.background.paper, 0.85),
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 64, gap: 1 }}>
            {user && (
              <IconButton
                sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 0.5 }}
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
              >
                <MenuIcon />
              </IconButton>
            )}

            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                mr: { md: 3 },
                color: 'text.primary',
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <SupportAgentIcon fontSize="small" />
              </Box>
              <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                QuickDesk
              </Typography>
            </Box>

            {user && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                {navItems.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <Button
                      key={item.to}
                      component={Link}
                      to={item.to}
                      size="small"
                      startIcon={item.icon}
                      sx={{
                        px: 1.5,
                        py: 0.8,
                        color: active ? 'primary.main' : 'text.secondary',
                        bgcolor: active
                          ? (theme) => alpha(theme.palette.primary.main, 0.1)
                          : 'transparent',
                        '&:hover': {
                          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                          color: 'primary.main',
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Box>
            )}

            <Box sx={{ flexGrow: 1 }} />

            <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              <IconButton onClick={toggleColorMode} aria-label="Toggle color theme" size="small">
                {mode === 'dark' ? (
                  <LightModeOutlinedIcon fontSize="small" />
                ) : (
                  <DarkModeOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            {user ? (
              <>
                <Button
                  component={Link}
                  to="/new-ticket"
                  variant="contained"
                  size="small"
                  startIcon={<AddCircleOutlineIcon />}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' }, ml: 1 }}
                >
                  New Ticket
                </Button>

                <Tooltip title="Notifications">
                  <IconButton
                    component={Link}
                    to="/notifications"
                    aria-label="Notifications"
                    size="small"
                    sx={{ ml: 0.5 }}
                  >
                    <Badge badgeContent={unreadCount} color="error" max={99}>
                      <NotificationsOutlinedIcon fontSize="small" />
                    </Badge>
                  </IconButton>
                </Tooltip>

                <Tooltip title={`${user.name} (${user.role})`}>
                  <IconButton
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    aria-label="Account menu"
                    sx={{ p: 0.5, ml: 0.5 }}
                  >
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        fontSize: 13,
                        fontWeight: 700,
                        bgcolor: 'primary.main',
                        color: '#fff',
                      }}
                    >
                      {getInitials(user.name)}
                    </Avatar>
                  </IconButton>
                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: 2 } } }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                      {user.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {user.email}
                    </Typography>
                    <Chip label={user.role} size="small" color="primary" variant="outlined" sx={{ mt: 1 }} />
                  </Box>
                  <Divider />
                  <MenuItem component={Link} to="/profile" onClick={() => setAnchorEl(null)}>
                    <ListItemIcon>
                      <PersonOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    Profile &amp; Settings
                  </MenuItem>
                  <MenuItem component={Link} to="/notifications" onClick={() => setAnchorEl(null)}>
                    <ListItemIcon>
                      <NotificationsOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    Notifications
                    {unreadCount > 0 && (
                      <Chip label={unreadCount} size="small" color="error" sx={{ ml: 'auto', height: 20 }} />
                    )}
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={onLogout} sx={{ color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'error.main' }}>
                      <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
                <Button component={Link} to="/login" size="small" color="inherit">
                  Sign In
                </Button>
                <Button component={Link} to="/register" variant="contained" size="small">
                  Get Started
                </Button>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        slotProps={{ paper: { sx: { width: 260 } } }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <SupportAgentIcon fontSize="small" />
          </Box>
          <Typography variant="h6" fontWeight={800}>
            QuickDesk
          </Typography>
        </Box>
        <Divider />
        <List sx={{ px: 1 }}>
          {navItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={Link}
              to={item.to}
              selected={isActive(item.to)}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 1.5, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
          <ListItemButton
            component={Link}
            to="/new-ticket"
            onClick={() => setMobileOpen(false)}
            sx={{ borderRadius: 1.5, mb: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <AddCircleOutlineIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="New Ticket" />
          </ListItemButton>
        </List>
        <Divider sx={{ mt: 'auto' }} />
        <List sx={{ px: 1, pb: 2 }}>
          <ListItemButton onClick={onLogout} sx={{ borderRadius: 1.5, color: 'error.main' }}>
            <ListItemIcon sx={{ minWidth: 36, color: 'error.main' }}>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Sign Out" />
          </ListItemButton>
        </List>
      </Drawer>
    </>
  );
}

export default Header;
