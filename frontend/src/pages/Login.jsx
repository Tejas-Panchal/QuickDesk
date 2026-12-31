import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { login, reset } from '../features/auth/authSlice';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  InputAdornment,
  IconButton,
  Divider,
} from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Spinner from '../components/Spinner';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@quickdesk.local', pass: 'Admin@123' },
  { role: 'Agent', email: 'agent@quickdesk.local', pass: 'Agent@123' },
  { role: 'User', email: 'user@quickdesk.local', pass: 'User@123' },
];

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const { email, password } = formData;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }
    if (isSuccess || user) {
      navigate('/');
    }
    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password');
      return;
    }
    dispatch(login({ email: email.trim(), password }));
  };

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <Container component="main" maxWidth="xs" sx={{ pt: { xs: 2, sm: 6 } }}>
      <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              mb: 1.5,
            }}
          >
            <SupportAgentIcon />
          </Box>
          <Typography component="h1" variant="h5" fontWeight={700}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sign in to your QuickDesk workspace
          </Typography>
        </Box>

        <Box component="form" onSubmit={onSubmit} noValidate>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            type="email"
            value={email}
            onChange={onChange}
            autoFocus
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            id="password"
            value={password}
            onChange={onChange}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" fullWidth variant="contained" size="large" sx={{ mt: 2.5, mb: 2 }}>
            Sign In
          </Button>
          <Typography variant="body2" align="center" color="text.secondary">
            Don't have an account?{' '}
            <Box component={Link} to="/register" sx={{ color: 'primary.main', fontWeight: 600 }}>
              Create one
            </Box>
          </Typography>
        </Box>

        <Divider sx={{ my: 2.5 }}>
          <Typography variant="caption" color="text.secondary">
            Demo quick-fill
          </Typography>
        </Divider>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
          {DEMO_ACCOUNTS.map((acc) => (
            <Button
              key={acc.role}
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => setFormData({ email: acc.email, password: acc.pass })}
            >
              {acc.role}
            </Button>
          ))}
        </Box>
      </Paper>
    </Container>
  );
}

export default Login;
