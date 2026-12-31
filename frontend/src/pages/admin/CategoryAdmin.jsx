import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  reset,
} from '../../features/tickets/ticketSlice';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import BackButton from '../../components/BackButton';

function CategoryAdmin() {
  const { categories, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.tickets
  );
  const dispatch = useDispatch();

  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }
    if (isSuccess && message) {
      toast.success(message);
      setNewCategoryName('');
      setEditingId(null);
      setEditingName('');
    }
    if (isError || isSuccess) {
      dispatch(reset());
    }
  }, [isError, isSuccess, message, dispatch]);

  useEffect(() => {
    dispatch(getCategories());
  }, [dispatch]);

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      toast.error('Category name cannot be empty');
      return;
    }
    dispatch(createCategory({ name: newCategoryName.trim() }));
  };

  const handleSaveEdit = () => {
    if (!editingName.trim()) {
      toast.error('Category name cannot be empty');
      return;
    }
    dispatch(updateCategory({ id: editingId, name: editingName.trim() }));
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      dispatch(deleteCategory(deleteTarget._id));
      setDeleteTarget(null);
    }
  };

  if (isLoading && categories.length === 0) {
    return <CircularProgress sx={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <Container maxWidth="sm">
      <BackButton to="/" label="Dashboard" />
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1">
          Manage Categories
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Organize support tickets by topic. Categories with linked tickets cannot be deleted.
        </Typography>
      </Box>

      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
          Create New Category
        </Typography>
        <Box component="form" onSubmit={handleCreateCategory} sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
          <TextField
            label="Category Name"
            variant="outlined"
            size="small"
            fullWidth
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            startIcon={!isLoading && <AddIcon />}
            disabled={isLoading}
            sx={{ flexShrink: 0 }}
          >
            {isLoading ? <CircularProgress color="inherit" size={20} /> : 'Add'}
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ overflow: 'hidden' }}>
        <Box sx={{ px: 2.5, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Existing Categories
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {categories.length} total
          </Typography>
        </Box>
        <Divider />
        {categories.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No categories yet. Add one above.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {categories.map((category, idx) => {
              const isEditing = editingId === category._id;
              return (
                <ListItem
                  key={category._id}
                  divider={idx < categories.length - 1}
                  secondaryAction={
                    isEditing ? (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          edge="end"
                          aria-label="save"
                          color="primary"
                          onClick={handleSaveEdit}
                          disabled={isLoading}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          edge="end"
                          aria-label="cancel"
                          onClick={() => {
                            setEditingId(null);
                            setEditingName('');
                          }}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          edge="end"
                          aria-label="edit"
                          onClick={() => {
                            setEditingId(category._id);
                            setEditingName(category.name);
                          }}
                          disabled={isLoading}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          color="error"
                          onClick={() => setDeleteTarget(category)}
                          disabled={isLoading}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    )
                  }
                >
                  {isEditing ? (
                    <TextField
                      size="small"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      autoFocus
                      sx={{ mr: 10, maxWidth: 280 }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveEdit();
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                          setEditingName('');
                        }
                      }}
                    />
                  ) : (
                    <ListItemText primary={category.name} />
                  )}
                </ListItem>
              );
            })}
          </List>
        )}
      </Paper>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This will only
            succeed if no tickets reference it.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default CategoryAdmin;
