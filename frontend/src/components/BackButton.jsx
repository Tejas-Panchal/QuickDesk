import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

function BackButton({ to, label = 'Back' }) {
  const navigate = useNavigate();

  return (
    <Button
      size="small"
      color="inherit"
      startIcon={<ArrowBackIcon fontSize="small" />}
      onClick={() => (to ? navigate(to) : navigate(-1))}
      sx={{
        mb: 2,
        color: 'text.secondary',
        px: 1,
        '&:hover': { color: 'text.primary' },
      }}
    >
      {label}
    </Button>
  );
}

export default BackButton;
