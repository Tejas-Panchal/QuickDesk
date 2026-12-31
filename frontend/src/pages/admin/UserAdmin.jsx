import { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { getUsers, updateUserRole, reset } from '../../features/admin/adminSlice';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  Box,
  Avatar,
  TextField,
  InputAdornment,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import BackButton from '../../components/BackButton';
import Spinner from '../../components/Spinner';
import { getInitials, shortId } from '../../utils/format';

function UserAdmin() {
  const dispatch = useDispatch();
  const { users, isLoading, isError, message } = useSelector((state) => state.admin);
  const { user: loggedInUser } = useSelector((state) => state.auth);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(getUsers());
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
    }
  }, [isError, message]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleRoleChange = (userId, newRole) => {
    dispatch(updateUserRole({ userId, roleData: { role: newRole } }))
      .unwrap()
      .then(() => {
        toast.success('User role updated successfully!');
      })
      .catch((error) => {
        toast.error(`Failed to update role: ${error}`);
      });
  };

  if (isLoading) {
    return <Spinner />;
  }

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
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            User Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {users.length} registered account{users.length === 1 ? '' : 's'}
          </Typography>
        </Box>
        <TextField
          size="small"
          placeholder="Search name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: { xs: '100%', sm: 280 } }}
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
      </Box>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="user table">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell align="center">Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.map((user) => {
              const isSelf = user._id === loggedInUser?._id;
              return (
                <TableRow key={user._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" className="tabular-nums">
                      {shortId(user._id)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: 12,
                          fontWeight: 700,
                          bgcolor: user.role === 'Admin' ? 'error.main' : user.role === 'Support Agent' ? 'primary.main' : 'secondary.main',
                          color: '#fff',
                        }}
                      >
                        {getInitials(user.name)}
                      </Avatar>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {user.name}
                        </Typography>
                        {isSelf && <Chip label="You" size="small" variant="outlined" sx={{ height: 18, fontSize: 10 }} />}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell align="center">
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                      <Select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        disabled={isSelf}
                      >
                        <MenuItem value="End User">End User</MenuItem>
                        <MenuItem value="Support Agent">Support Agent</MenuItem>
                        <MenuItem value="Admin">Admin</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}

export default UserAdmin;
