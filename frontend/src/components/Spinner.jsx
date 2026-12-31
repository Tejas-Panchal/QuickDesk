import { Box, CircularProgress } from '@mui/material';

function Spinner() {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '40vh',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

export default Spinner;
