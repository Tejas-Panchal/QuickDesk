import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Box } from '@mui/material';
import { useColorMode } from './context/ThemeContext';
import Dashboard from './pages/Dashboard';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Header from './components/Header';
import NewTicket from './pages/NewTicket';
import Tickets from './pages/Tickets';
import Ticket from './pages/Ticket';
import AdminRoute from './components/AdminRoute';
import CategoryAdmin from './pages/admin/CategoryAdmin';
import UserAdmin from './pages/admin/UserAdmin';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

function App() {
  const { mode } = useColorMode();

  return (
    <>
      <Router>
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Header />
          <Box component="main" sx={{ flexGrow: 1, pt: 3, pb: 6 }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private Routes */}
              <Route path="/" element={<PrivateRoute />}>
                <Route path="/" element={<Dashboard />} />
              </Route>
              <Route path="/new-ticket" element={<PrivateRoute />}>
                <Route path="/new-ticket" element={<NewTicket />} />
              </Route>
              <Route path="/tickets" element={<PrivateRoute />}>
                <Route path="/tickets" element={<Tickets />} />
              </Route>
              <Route path="/ticket/:ticketId" element={<PrivateRoute />}>
                <Route path="/ticket/:ticketId" element={<Ticket />} />
              </Route>
              <Route path="/notifications" element={<PrivateRoute />}>
                <Route path="/notifications" element={<Notifications />} />
              </Route>
              <Route path="/profile" element={<PrivateRoute />}>
                <Route path="/profile" element={<Profile />} />
              </Route>
              <Route path="/admin/categories" element={<AdminRoute />}>
                <Route path="/admin/categories" element={<CategoryAdmin />} />
              </Route>
              <Route path="/admin/users" element={<AdminRoute />}>
                <Route path="/admin/users" element={<UserAdmin />} />
              </Route>
            </Routes>
          </Box>
        </Box>
      </Router>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        newestOnTop
        theme={mode === 'dark' ? 'dark' : 'light'}
      />
    </>
  );
}

export default App;
