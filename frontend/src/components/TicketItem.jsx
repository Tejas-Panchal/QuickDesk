import { Link } from 'react-router-dom';
import { Card, CardContent, Typography, Button, Grid, Chip, Box } from '@mui/material';

const getStatusColor = (status) => {
  switch (status) {
    case 'Open':
      return 'success';
    case 'In Progress':
      return 'warning';
    case 'Resolved':
      return 'info';
    case 'Closed':
      return 'default';
    default:
      return 'default';
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Urgent':
      return 'error';
    case 'High':
      return 'warning';
    case 'Medium':
      return 'primary';
    case 'Low':
      return 'default';
    default:
      return 'default';
  }
};

function TicketItem({ ticket }) {
  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {new Date(ticket.createdAt).toLocaleString('en-US')}
          </Typography>
          <Typography variant="h6" component="div" sx={{ my: 1 }}>
            {ticket.subject}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip label={ticket.status} color={getStatusColor(ticket.status)} size="small" />
            {ticket.priority && (
              <Chip
                label={ticket.priority}
                color={getPriorityColor(ticket.priority)}
                size="small"
                variant="outlined"
              />
            )}
            {ticket.category?.name && (
              <Chip label={ticket.category.name} variant="outlined" size="small" />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
            {ticket.assignedTo?.name ? `Assigned to: ${ticket.assignedTo.name}` : 'Unassigned'}
          </Typography>
        </CardContent>
        <Button
          component={Link}
          to={`/ticket/${ticket._id}`}
          size="small"
          sx={{ m: 1.5, alignSelf: 'flex-start' }}
        >
          View Details
        </Button>
      </Card>
    </Grid>
  );
}

export default TicketItem;
