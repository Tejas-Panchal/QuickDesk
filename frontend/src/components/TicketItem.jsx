import { Link } from 'react-router-dom';
import { Card, CardContent, Typography, Grid, Chip, Box, Avatar, Tooltip } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { useColorMode } from '../context/ThemeContext';
import { PRIORITY_COLORS, getStatusBadgeSx, getPriorityBadgeSx } from '../theme';
import { timeAgo, formatDateTime, getInitials, shortId } from '../utils/format';

function TicketItem({ ticket }) {
  const { mode } = useColorMode();
  const replyCount = Array.isArray(ticket.comments) ? ticket.comments.length : 0;
  const attachmentCount = Array.isArray(ticket.attachments) ? ticket.attachments.length : 0;
  const voteScore =
    (Array.isArray(ticket.upvotes) ? ticket.upvotes.length : 0) -
    (Array.isArray(ticket.downvotes) ? ticket.downvotes.length : 0);
  const priorityToken = PRIORITY_COLORS[ticket.priority] || PRIORITY_COLORS.Medium;

  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }}>
      <Card
        component={Link}
        to={`/ticket/${ticket._id}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: `4px solid ${priorityToken.accent}`,
          transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
          '&:hover': {
            transform: 'translateY(-3px)',
            boxShadow:
              mode === 'dark'
                ? '0 10px 24px rgba(0, 0, 0, 0.45)'
                : '0 10px 24px rgba(15, 23, 42, 0.08)',
          },
        }}
      >
        <CardContent sx={{ flexGrow: 1, pb: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" className="tabular-nums">
              {shortId(ticket._id)}
            </Typography>
            <Tooltip title={formatDateTime(ticket.createdAt)}>
              <Typography variant="caption" color="text.secondary">
                {timeAgo(ticket.createdAt)}
              </Typography>
            </Tooltip>
          </Box>

          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.35,
              minHeight: '2.7em',
            }}
          >
            {ticket.subject}
          </Typography>

          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip label={ticket.status} size="small" sx={getStatusBadgeSx(ticket.status, mode)} />
            {ticket.priority && (
              <Chip
                label={ticket.priority}
                size="small"
                sx={getPriorityBadgeSx(ticket.priority, mode)}
              />
            )}
            {ticket.category?.name && (
              <Chip label={ticket.category.name} variant="outlined" size="small" />
            )}
          </Box>
        </CardContent>

        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                fontSize: 10,
                fontWeight: 700,
                bgcolor: ticket.assignedTo?.name ? 'primary.main' : 'action.disabledBackground',
                color: ticket.assignedTo?.name ? '#fff' : 'text.secondary',
              }}
            >
              {ticket.assignedTo?.name ? getInitials(ticket.assignedTo.name) : '?'}
            </Avatar>
            <Typography variant="caption" color="text.secondary" noWrap>
              {ticket.assignedTo?.name || 'Unassigned'}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary', flexShrink: 0 }}>
            {attachmentCount > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }} title="Attachments">
                <AttachFileIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption" className="tabular-nums">
                  {attachmentCount}
                </Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }} title="Net votes">
              <ThumbUpOffAltIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" className="tabular-nums">
                {voteScore}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }} title="Replies">
              <ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" className="tabular-nums">
                {replyCount}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Card>
    </Grid>
  );
}

export default TicketItem;
