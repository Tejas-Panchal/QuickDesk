import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createTicket, getCategories, reset } from '../features/tickets/ticketSlice';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Paper,
  Grid,
  IconButton,
  Avatar,
  alpha,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import { getInitials } from '../utils/format';
import axios from 'axios';

function NewTicket() {
  const { user } = useSelector((state) => state.auth);
  const { categories, isLoading, isError, message } = useSelector((state) => state.tickets);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getCategories());
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
    }
  }, [isError, message]);

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('attachment', file);
    setUploading(true);

    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post('/api/upload', formData, config);
      setAttachmentUrl(data.url);
      toast.success(data.message || 'Attachment uploaded');
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        'File upload failed. Only JPG, JPEG, and PNG images under 5MB are allowed.';
      toast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!category || !subject.trim() || !description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const ticketData = {
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
      attachments: attachmentUrl ? [attachmentUrl] : [],
    };

    dispatch(createTicket(ticketData))
      .unwrap()
      .then(() => {
        toast.success('New ticket created!');
        navigate('/tickets', { replace: true });
      })
      .catch((error) => {
        toast.error(error);
      });
  };

  if (isLoading && categories.length === 0) {
    return <Spinner />;
  }

  return (
    <Container maxWidth="md">
      <BackButton to="/tickets" label="Back to Tickets" />

      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create New Ticket
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Describe your issue clearly so our support team can resolve it faster.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper component="form" onSubmit={onSubmit} sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel id="category-select-label">Category</InputLabel>
                  <Select
                    labelId="category-select-label"
                    id="category"
                    value={category}
                    label="Category"
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="priority-select-label">Priority</InputLabel>
                  <Select
                    labelId="priority-select-label"
                    id="priority"
                    value={priority}
                    label="Priority"
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <MenuItem value="Low">Low — Minor question</MenuItem>
                    <MenuItem value="Medium">Medium — Standard issue</MenuItem>
                    <MenuItem value="High">High — Blocking work</MenuItem>
                    <MenuItem value="Urgent">Urgent — System down</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Subject"
                  id="subject"
                  placeholder="Short summary of the issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  fullWidth
                  required
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description"
                  id="description"
                  placeholder="Include steps to reproduce, expected behavior, and any relevant details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  fullWidth
                  multiline
                  rows={5}
                  required
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                {attachmentUrl ? (
                  <Box
                    sx={{
                      position: 'relative',
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'inline-block',
                    }}
                  >
                    <img
                      src={attachmentUrl}
                      alt="Uploaded preview"
                      style={{ display: 'block', maxHeight: 180, maxWidth: '100%' }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => setAttachmentUrl('')}
                      aria-label="Remove attachment"
                      sx={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        bgcolor: 'rgba(0,0,0,0.65)',
                        color: '#fff',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ) : (
                  <Box
                    component="label"
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      borderRadius: 2,
                      border: '2px dashed',
                      borderColor: 'divider',
                      cursor: uploading ? 'wait' : 'pointer',
                      transition: 'border-color 0.15s ease, background-color 0.15s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                      },
                    }}
                  >
                    {uploading ? (
                      <CircularProgress size={26} sx={{ mb: 1 }} />
                    ) : (
                      <CloudUploadOutlinedIcon color="primary" sx={{ fontSize: 32, mb: 0.75 }} />
                    )}
                    <Typography variant="body2" fontWeight={600}>
                      {uploading ? 'Uploading attachment...' : 'Click to attach an image'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      JPG or PNG, up to 5 MB (optional)
                    </Typography>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      hidden
                      disabled={uploading}
                      onChange={uploadFileHandler}
                    />
                  </Box>
                )}
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  endIcon={!isLoading && <SendIcon />}
                  disabled={isLoading || uploading}
                >
                  {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Submit Ticket'}
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Requester
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5 }}>
              <Avatar sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>
                {getInitials(user?.name)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={600} noWrap>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                  {user?.email}
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Paper sx={{ p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Tips for Faster Resolution
            </Typography>
            <Box component="ul" sx={{ pl: 2.25, m: 0, color: 'text.secondary', fontSize: 13, lineHeight: 1.7 }}>
              <li>Pick the closest matching category.</li>
              <li>Use a specific, searchable subject line.</li>
              <li>Attach a screenshot if the issue is visual.</li>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default NewTicket;
