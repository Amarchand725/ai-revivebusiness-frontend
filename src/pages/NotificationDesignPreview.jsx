import React, { useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  List,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowForward,
  AssignmentInd,
  BusinessCenter,
  CheckCircle,
  DoneAll,
  Edit,
  ErrorOutline,
  EventAvailable,
  Inbox,
  MarkEmailRead,
  MoreHoriz,
  Notifications,
  OpenInNew,
  PersonAdd,
  Refresh,
  SyncAlt,
  TaskAlt,
} from '@mui/icons-material';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'demo-lead-assigned',
    kind: 'assignment',
    title: 'New lead assigned',
    message: 'BrightPath Consulting has been assigned to you for follow-up.',
    actor: 'Assigned by Sarah Mitchell',
    time: '8 min ago',
    fullTime: 'Dec 31, 2026 at 10:42 AM',
    record: 'BrightPath Consulting',
    action: 'View lead',
    path: '/leads/view/demo-lead',
    unread: true,
  },
  {
    id: 'demo-task',
    kind: 'task',
    title: 'New task assigned',
    message: 'Verify merchant documents for BrightPath Consulting.',
    actor: 'Assigned by Daniel Brooks',
    time: '32 min ago',
    fullTime: 'Dec 31, 2026 at 10:18 AM',
    record: 'Due Jan 2, 2027 · High priority',
    action: 'Open task',
    path: '/tasks/view/demo-task',
    unread: true,
  },
  {
    id: 'demo-status',
    kind: 'status',
    title: 'Lead status updated',
    message: 'BrightPath Consulting moved from In process to Sale generated.',
    actor: 'Changed by Olivia Carter',
    time: '2 hr ago',
    fullTime: 'Dec 31, 2026 at 8:50 AM',
    record: 'In process → Sale generated',
    action: 'View lead',
    path: '/leads/view/demo-lead',
    unread: true,
  },
  {
    id: 'demo-update',
    kind: 'update',
    title: 'Lead details updated',
    message: 'Contact information and follow-up notes were updated.',
    actor: 'Updated by Michael Turner',
    time: 'Yesterday',
    fullTime: 'Dec 30, 2026 at 4:15 PM',
    record: 'BrightPath Consulting',
    action: 'Review changes',
    path: '/leads/view/demo-lead',
    unread: false,
  },
  {
    id: 'demo-meeting',
    kind: 'meeting',
    title: 'Meeting scheduled',
    message: 'Discovery call scheduled for BrightPath Consulting.',
    actor: 'Scheduled by Sarah Mitchell',
    time: 'Yesterday',
    fullTime: 'Dec 30, 2026 at 2:30 PM',
    record: 'Jan 2, 2027 · 11:00 AM–11:30 AM',
    action: 'View meeting',
    path: '/meetings/view/demo-meeting',
    unread: false,
  },
];

const EVENT_META = {
  assignment: { icon: PersonAdd, label: 'Assignment', color: 'primary' },
  task: { icon: TaskAlt, label: 'Task', color: 'secondary' },
  status: { icon: SyncAlt, label: 'Status change', color: 'success' },
  update: { icon: Edit, label: 'Record update', color: 'warning' },
  meeting: { icon: EventAvailable, label: 'Meeting', color: 'info' },
};

const STATUS_COLORS = {
  success: '#15803d',
  warning: '#b45309',
  info: '#0369a1',
  secondary: '#6d28d9',
  primary: '#154A8A',
};

function EventIcon({ kind, size = 40 }) {
  const theme = useTheme();
  const meta = EVENT_META[kind] || EVENT_META.assignment;
  const Icon = meta.icon;
  const color = meta.color === 'primary'
    ? theme.palette.primary.main
    : STATUS_COLORS[meta.color] || theme.palette[meta.color]?.main || theme.palette.primary.main;

  return (
    <Avatar
      variant="rounded"
      sx={{
        width: size,
        height: size,
        bgcolor: alpha(color, 0.1),
        color,
        flexShrink: 0,
      }}
    >
      <Icon sx={{ fontSize: size * 0.52 }} />
    </Avatar>
  );
}

function NotificationItem({ notification, compact = false, onOpen, onRead }) {
  const meta = EVENT_META[notification.kind] || EVENT_META.assignment;
  return (
    <Box
      component="article"
      aria-label={`${notification.title}, ${notification.unread ? 'unread' : 'read'}`}
      sx={{
        position: 'relative',
        px: compact ? 2 : 2.5,
        py: compact ? 1.75 : 2,
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-start',
        bgcolor: notification.unread ? (theme) => alpha(theme.palette.primary.main, 0.035) : 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        cursor: 'pointer',
        transition: 'background-color 150ms ease',
        '&:hover, &:focus-within': { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.065) },
        '&:last-child': { borderBottom: 0 },
      }}
      onClick={() => onOpen(notification)}
    >
      <EventIcon kind={notification.kind} size={compact ? 36 : 42} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
          <Typography variant={compact ? 'body2' : 'subtitle2'} sx={{ fontWeight: notification.unread ? 700 : 600, color: 'text.primary' }}>
            {notification.title}
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
            <Typography variant="caption" color="text.secondary">{notification.time}</Typography>
            {notification.unread && <Box aria-label="Unread" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'primary.main' }} />}
          </Stack>
        </Stack>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.4, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {notification.message}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.75 }} flexWrap="wrap" useFlexGap>
          <Chip size="small" label={meta.label} variant="outlined" sx={{ height: 22, fontSize: 11, color: 'text.secondary', borderColor: 'divider' }} />
          {!compact && <Typography variant="caption" color="text.secondary">{notification.actor}</Typography>}
        </Stack>
        {!compact && (
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mt: 1.25 }}>
            <Typography variant="caption" color="text.secondary">{notification.record}</Typography>
            <Button size="small" endIcon={<ArrowForward />} sx={{ textTransform: 'none', p: 0, minWidth: 0 }}>
              {notification.action}
            </Button>
          </Stack>
        )}
      </Box>
      {notification.unread && (
        <Tooltip title="Mark as read">
          <IconButton
            size="small"
            aria-label={`Mark ${notification.title} as read`}
            onClick={(event) => { event.stopPropagation(); onRead(notification.id); }}
            sx={{ mt: 4, color: 'text.secondary' }}
          >
            <MarkEmailRead fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

function DetailCard({ kind, title, description, details, action }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, height: '100%', boxShadow: 'none' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <EventIcon kind={kind} size={44} />
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.2 }}>{EVENT_META[kind].label}</Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{title}</Typography>
        </Box>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.65 }}>{description}</Typography>
      <Box sx={{ bgcolor: 'grey.50', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 2 }}>
        {details.map(([label, value]) => (
          <Stack key={label} direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.75 }}>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant="body2" align="right" sx={{ fontWeight: 600 }}>{value}</Typography>
          </Stack>
        ))}
      </Box>
      <Button endIcon={<OpenInNew />} sx={{ mt: 2.5, textTransform: 'none' }}>{action}</Button>
    </Paper>
  );
}

function EmailPreview() {
  const theme = useTheme();
  return (
    <Box sx={{ bgcolor: '#eef2f6', p: { xs: 2, sm: 4 }, borderRadius: 2 }}>
      <Paper sx={{ maxWidth: 640, mx: 'auto', overflow: 'hidden', borderRadius: 2, border: '1px solid', borderColor: 'divider', boxShadow: '0 8px 28px rgba(15, 23, 42, 0.08)' }}>
        <Box sx={{ px: { xs: 3, sm: 5 }, py: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box component="img" src="/images/revivebussiness-loogo.png" alt="Revive Business" sx={{ height: 44, maxWidth: 190, objectFit: 'contain' }} />
          <Chip size="small" label="Task notification" sx={{ bgcolor: alpha(theme.palette.primary.main, 0.08), color: 'primary.main', fontWeight: 600 }} />
        </Box>
        <Box sx={{ px: { xs: 3, sm: 5 }, py: 4 }}>
          <EventIcon kind="task" size={48} />
          <Typography variant="h5" sx={{ mt: 2, fontWeight: 700, color: 'text.primary' }}>New task assigned</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, lineHeight: 1.7 }}>
            Hello Daniel, a new task has been assigned to you by Sarah Mitchell.
          </Typography>
          <Paper variant="outlined" sx={{ mt: 3, p: 2.5, bgcolor: 'grey.50', boxShadow: 'none' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Verify merchant documents</Typography>
            {[
              ['Related lead', 'BrightPath Consulting'],
              ['Due date', 'January 2, 2027'],
              ['Priority', 'High'],
              ['Assigned by', 'Sarah Mitchell'],
            ].map(([label, value]) => (
              <Stack key={label} direction="row" spacing={2} sx={{ py: 0.65 }}>
                <Typography variant="body2" color="text.secondary" sx={{ width: 110, flexShrink: 0 }}>{label}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{value}</Typography>
              </Stack>
            ))}
          </Paper>
          <Button variant="contained" endIcon={<ArrowForward />} sx={{ mt: 3, px: 3, py: 1.25, textTransform: 'none' }}>
            View task
          </Button>
          <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 3, lineHeight: 1.6 }}>
            You received this email because you are assigned to this task. No sensitive account information is included.
          </Typography>
        </Box>
        <Box sx={{ px: 5, py: 2.5, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">Revive Business CRM · Notification preferences · Help center</Typography>
        </Box>
      </Paper>
    </Box>
  );
}

const NotificationDesignPreview = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState('all');
  const [demoState, setDemoState] = useState('ready');
  const [lastAction, setLastAction] = useState('');
  const unreadCount = notifications.filter((item) => item.unread).length;
  const visibleNotifications = useMemo(
    () => notifications.filter((item) => filter === 'all' || item.unread),
    [notifications, filter],
  );

  const markRead = (id) => {
    setNotifications((items) => items.map((item) => item.id === id ? { ...item, unread: false } : item));
    setLastAction('Mock notification marked as read. No API request was made.');
  };
  const markAllRead = () => {
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })));
    setLastAction('All mock notifications marked as read. No API request was made.');
  };
  const openNotification = (notification) => {
    markRead(notification.id);
    setLastAction(`Demo action: “${notification.action}” would navigate to ${notification.path}.`);
  };
  const resetDemo = () => {
    setNotifications(INITIAL_NOTIFICATIONS);
    setDemoState('ready');
    setLastAction('');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f8fb', pb: 6 }}>
      <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl" sx={{ height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
            <Box component="img" src="/images/revivebussiness-loogo.png" alt="Revive Business" sx={{ height: { xs: 38, sm: 48 }, maxWidth: { xs: 145, sm: 210 }, objectFit: 'contain' }} />
            <Chip label="Design preview · Mock data" color="primary" variant="outlined" size="small" sx={{ display: { xs: 'none', md: 'flex' }, fontWeight: 600 }} />
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Tooltip title="Preview notification bell">
              <IconButton aria-label={`Notifications, ${unreadCount} unread`} onClick={() => setActiveTab(0)} color="primary">
                <Badge badgeContent={unreadCount} color="error"><Notifications /></Badge>
              </IconButton>
            </Tooltip>
            <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14 }}>DB</Avatar>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ pt: { xs: 3, sm: 4 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>Notification experience</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.75 }}>
              Proposed enterprise design using existing ReviveBusiness modules and theme.
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<Refresh />} onClick={resetDemo} sx={{ textTransform: 'none' }}>Reset demo</Button>
        </Stack>

        <Alert severity="info" icon={<BusinessCenter />} sx={{ mb: 3 }}>
          This is an isolated visual demo. Names, records and actions are fictional; no production data or notification API is used.
        </Alert>
        {lastAction && <Alert severity="success" onClose={() => setLastAction('')} sx={{ mb: 3 }}>{lastAction}</Alert>}

        <Paper variant="outlined" sx={{ borderRadius: 2, boxShadow: 'none', mb: 3 }}>
          <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)} variant="scrollable" allowScrollButtonsMobile aria-label="Notification design examples">
            <Tab label="Dropdown & full list" />
            <Tab label="Assignment, update & status" />
            <Tab label="Email design" />
            <Tab label="Loading, empty & error" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <Grid container spacing={3} alignItems="start">
            <Grid item xs={12} lg={5}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Navbar dropdown</Typography>
              <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.07)' }}>
                <Box sx={{ px: 2.5, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Notifications</Typography>
                    <Typography variant="caption" color="text.secondary">{unreadCount} unread updates</Typography>
                  </Box>
                  <Button size="small" startIcon={<DoneAll />} disabled={!unreadCount} onClick={markAllRead} sx={{ textTransform: 'none' }}>Mark all read</Button>
                </Box>
                <Divider />
                <Box sx={{ maxHeight: 470, overflowY: 'auto' }}>
                  {notifications.filter((item) => item.unread).length ? notifications.filter((item) => item.unread).map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} compact onOpen={openNotification} onRead={markRead} />
                  )) : (
                    <Stack alignItems="center" sx={{ p: 5 }}><CheckCircle color="success" sx={{ fontSize: 40, mb: 1 }} /><Typography variant="body2" color="text.secondary">You’re all caught up</Typography></Stack>
                  )}
                </Box>
                <Divider />
                <Button fullWidth endIcon={<ArrowForward />} onClick={() => setFilter('all')} sx={{ py: 1.5, textTransform: 'none' }}>View all notifications</Button>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={7}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Full notification center</Typography>
                <Stack direction="row" spacing={1}>
                  <Button size="small" variant={filter === 'all' ? 'contained' : 'outlined'} onClick={() => setFilter('all')} sx={{ textTransform: 'none' }}>All</Button>
                  <Button size="small" variant={filter === 'unread' ? 'contained' : 'outlined'} onClick={() => setFilter('unread')} sx={{ textTransform: 'none' }}>Unread {unreadCount}</Button>
                </Stack>
              </Stack>
              <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: 'none' }}>
                <List disablePadding>
                  {visibleNotifications.length ? visibleNotifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onOpen={openNotification} onRead={markRead} />
                  )) : (
                    <Stack alignItems="center" sx={{ p: 6 }}><Inbox color="disabled" sx={{ fontSize: 44, mb: 1 }} /><Typography color="text.secondary">No unread notifications</Typography><Button onClick={() => setFilter('all')} sx={{ mt: 1, textTransform: 'none' }}>Show all</Button></Stack>
                  )}
                </List>
              </Paper>
            </Grid>
          </Grid>
        )}

        {activeTab === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <DetailCard kind="assignment" title="New lead assigned" description="A lead has been assigned to you for follow-up and further processing." action="View lead" details={[["Lead", "BrightPath Consulting"], ["Assigned by", "Sarah Mitchell"], ["Assigned at", "Dec 31, 2026 · 10:42 AM"]]} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailCard kind="task" title="New task assigned" description="A task has been assigned to you. Review the details and complete it before the due date." action="Open task" details={[["Task", "Verify merchant documents"], ["Related lead", "BrightPath Consulting"], ["Assigned by", "Daniel Brooks"], ["Due date", "Jan 2, 2027 · High priority"]]} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailCard kind="update" title="Lead details updated" description="An assigned lead was updated. Review the latest contact details and follow-up notes." action="Review changes" details={[["Lead", "BrightPath Consulting"], ["Updated by", "Michael Turner"], ["Changed", "Contact info, follow-up notes"], ["Updated at", "Dec 30, 2026 · 4:15 PM"]]} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailCard kind="status" title="Lead status updated" description="The status of an assigned lead has changed. You can open the lead to review its complete history." action="View status history" details={[["Lead", "BrightPath Consulting"], ["Previous status", "In process"], ["New status", "Sale generated"], ["Changed by", "Olivia Carter · 8:50 AM"]]} />
            </Grid>
          </Grid>
        )}

        {activeTab === 2 && <EmailPreview />}

        {activeTab === 3 && (
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2, boxShadow: 'none' }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
              {['ready', 'loading', 'empty', 'error'].map((state) => (
                <Button key={state} size="small" variant={demoState === state ? 'contained' : 'outlined'} onClick={() => setDemoState(state)} sx={{ textTransform: 'capitalize' }}>{state}</Button>
              ))}
            </Stack>
            <Paper variant="outlined" sx={{ minHeight: 280, borderRadius: 2, overflow: 'hidden', boxShadow: 'none' }}>
              {demoState === 'loading' && <Box sx={{ p: 3 }}>{[1, 2, 3].map((item) => <Stack key={item} direction="row" spacing={2} sx={{ mb: 3 }}><Skeleton variant="rounded" width={42} height={42} /><Box sx={{ flex: 1 }}><Skeleton width="38%" /><Skeleton width="85%" /><Skeleton width="55%" /></Box></Stack>)}</Box>}
              {demoState === 'ready' && <NotificationItem notification={notifications[0]} onOpen={openNotification} onRead={markRead} />}
              {demoState === 'empty' && <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 280, p: 4 }}><Avatar sx={{ bgcolor: 'grey.100', color: 'text.secondary', width: 56, height: 56, mb: 2 }}><Inbox /></Avatar><Typography variant="h6">No notifications yet</Typography><Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 0.75 }}>Assignments, record updates and status changes will appear here.</Typography></Stack>}
              {demoState === 'error' && <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 280, p: 4 }}><Avatar sx={{ bgcolor: 'error.lighter', color: 'error.main', width: 56, height: 56, mb: 2 }}><ErrorOutline /></Avatar><Typography variant="h6">Notifications couldn’t be loaded</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>Check your connection and try again.</Typography><Button variant="outlined" startIcon={<Refresh />} onClick={() => setDemoState('ready')} sx={{ mt: 2, textTransform: 'none' }}>Retry</Button></Stack>}
            </Paper>
          </Paper>
        )}

        <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" sx={{ mt: 4, color: 'text.secondary' }}>
          <AssignmentInd fontSize="small" />
          <Typography variant="caption">Preview interactions change local mock state only · Production implementation waits for approval</Typography>
          <MoreHoriz fontSize="small" />
        </Stack>
      </Container>
    </Box>
  );
};

export default NotificationDesignPreview;
