// src/components/Issues/IssueActionsMenu.js
import React from 'react';
import {
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import SyncAltOutlinedIcon from '@mui/icons-material/SyncAltOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import Can from '../permissions/Can';

const IssueActionsMenu = ({
  anchorEl,
  selectedIssue,
  onClose,
  onViewIssue,
  onEditIssue,
  onOpenStatusDialog,
  onOpenAssignDialog,
  onOpenAssignedUsersDialog,
  onDeleteIssue,
}) => {
  const handleView = () => {
    onViewIssue(selectedIssue.id);
    onClose();
  };

  const handleDelete = () => {
    onDeleteIssue(selectedIssue);
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
    >
      <Can permission="issue-view">
        <MenuItem onClick={handleView}>
          <ListItemIcon><VisibilityOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>View</ListItemText>
        </MenuItem>
      </Can>
      {/* <Can permission="issue-edit">
        <MenuItem onClick={handleEdit}>Edit</MenuItem>
      </Can> */}
      <Can permission="issue-status">
        <MenuItem onClick={onOpenStatusDialog}>
          <ListItemIcon><SyncAltOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Update Status</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="issue-assign-user">
        <MenuItem onClick={onOpenAssignDialog}>
          <ListItemIcon><PersonAddAltOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Assign User</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="issue-assigned-users-list">
        <MenuItem onClick={onOpenAssignedUsersDialog}>
          <ListItemIcon><GroupsOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Assigned Users</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="issue-delete">
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}><DeleteOutlineIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Can>
    </Menu>
  );
};

export default IssueActionsMenu;