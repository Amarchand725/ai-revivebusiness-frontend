import React, { useCallback, useMemo, useState } from 'react';
import {
  CircularProgress,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { alpha } from '@mui/material/styles';
import { useAuth } from '../../hooks/useAuth';
import { SweetAlert } from '../../utils/sweetAlert';

const evaluate = (value, row, fallback) => {
  const result = typeof value === 'function' ? value(row) : value;
  return result === undefined ? fallback : result;
};

/**
 * Module-owned action definitions, shared presentation. Permission checks here
 * only control visibility; API authorization remains authoritative.
 */
const DataTableRowActions = ({ row, actions = [], maxInline = 1, loading = false }) => {
  const { hasPermission } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [pendingId, setPendingId] = useState(null);

  const availableActions = useMemo(
    () => actions.filter((action) => {
      if (action.permission && !hasPermission(action.permission)) return false;
      if (action.permissions && !action.permissions.some(hasPermission)) return false;
      return evaluate(action.visible, row, true) !== false;
    }),
    [actions, hasPermission, row]
  );

  const closeMenu = useCallback(() => setAnchorEl(null), []);

  const runAction = useCallback(async (action) => {
    closeMenu();
    if (action.confirm) {
      const confirmation = typeof action.confirm === 'function' ? action.confirm(row) : action.confirm;
      const options = confirmation === true ? {} : confirmation;
      const result = await SweetAlert.confirm({
        title: options.title || `${action.label}?`,
        text: options.text || 'Please confirm this action.',
        icon: options.icon || (action.danger ? 'warning' : 'question'),
        confirmButtonText: options.confirmButtonText || action.label,
      });
      if (!result.isConfirmed) return;
    }

    setPendingId(action.id);
    try {
      await action.onClick?.(row);
    } finally {
      setPendingId(null);
    }
  }, [closeMenu, row]);

  const inlineCount = Math.max(0, Math.min(maxInline, availableActions.length));
  const inlineActions = availableActions.slice(0, inlineCount);
  const menuActions = availableActions.slice(inlineCount);
  const busy = loading || pendingId !== null;

  if (!availableActions.length) return null;

  const renderAction = (action) => {
    const disabled = busy || evaluate(action.disabled, row, false);
    const label = evaluate(action.label, row, action.label);
    const icon = evaluate(action.icon, row, action.icon);
    const content = action.render
      ? action.render(row, { disabled, onClick: () => runAction(action) })
      : <IconButton
          size="small"
          aria-label={label}
          color={action.danger ? 'error' : 'default'}
          sx={(theme) => ({
            width: 34,
            height: 34,
            color: action.danger ? 'error.main' : 'text.secondary',
            border: '1px solid transparent',
            borderRadius: 1.5,
            transition: 'background-color 140ms ease, border-color 140ms ease, color 140ms ease',
            '&:hover': {
              color: action.danger ? 'error.dark' : 'primary.main',
              bgcolor: alpha(action.danger ? theme.palette.error.main : theme.palette.primary.main, 0.08),
              borderColor: alpha(action.danger ? theme.palette.error.main : theme.palette.primary.main, 0.12),
            },
          })}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            runAction(action);
          }}
        >
          {pendingId === action.id ? <CircularProgress size={18} /> : icon}
        </IconButton>;

    return (
      <Tooltip key={action.id} title={action.tooltip || label}>
        <span>{content}</span>
      </Tooltip>
    );
  };

  return (
    <>
      {inlineActions.map(renderAction)}
      {menuActions.length > 0 && (
        <>
          <Tooltip title="More actions">
            <span>
              <IconButton
                size="small"
                aria-label="More actions"
                sx={(theme) => ({
                  width: 34,
                  height: 34,
                  borderRadius: 1.5,
                  color: 'text.secondary',
                  '&:hover': {
                    color: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  },
                })}
                disabled={busy}
                onClick={(event) => {
                  event.stopPropagation();
                  setAnchorEl(event.currentTarget);
                }}
              >
                {busy ? <CircularProgress size={18} /> : <MoreVertIcon fontSize="small" />}
              </IconButton>
            </span>
          </Tooltip>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={closeMenu}
            disableScrollLock
            onClick={(event) => event.stopPropagation()}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{
              elevation: 4,
              sx: {
                minWidth: 200,
                mt: 0.5,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                '& .MuiMenuItem-root': { minHeight: 42, mx: 0.5, borderRadius: 1.25 },
              },
            }}
          >
            {menuActions.map((action, index) => {
              const disabled = busy || evaluate(action.disabled, row, false);
              const label = evaluate(action.label, row, action.label);
              const icon = evaluate(action.icon, row, action.icon);
              return (
                <React.Fragment key={action.id}>
                  {action.divider && index > 0 && <Divider />}
                  <MenuItem
                    disabled={disabled}
                    onClick={() => runAction(action)}
                    sx={action.danger ? { color: 'error.main' } : undefined}
                  >
                    <ListItemIcon sx={action.danger ? { color: 'error.main' } : undefined}>
                      {pendingId === action.id ? <CircularProgress size={18} /> : icon}
                    </ListItemIcon>
                    <ListItemText>{label}</ListItemText>
                  </MenuItem>
                </React.Fragment>
              );
            })}
          </Menu>
        </>
      )}
    </>
  );
};

export default React.memo(DataTableRowActions);
