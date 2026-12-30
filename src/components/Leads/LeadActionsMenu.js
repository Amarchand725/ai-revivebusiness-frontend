import React from 'react';
import { ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import SyncAltOutlinedIcon from '@mui/icons-material/SyncAltOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import Can from '../permissions/Can';

const LeadActionsMenu = ({
  anchorEl,
  selectedLead,
  onClose,
  onViewLead,
  onEditLead,
  onCreateOrder,
  onOpenStatusDialog,
  onOpenAssignDialog,
  onOpenShareDialog,
  onOpenAttachmentsDialog,
  onOpenIssueDialog,
  onOpenAssignedUsersDialog,
  onDeleteLead,
}) => {
  const handleView = () => {
    onViewLead(selectedLead.id);
    onClose();
  };

  const handleEdit = () => {
    onEditLead(selectedLead.id);
    onClose();
  };

  const handleDelete = () => {
    onDeleteLead(selectedLead);
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
    >
      <Can permission="lead-view">
        <MenuItem onClick={handleView}>
          <ListItemIcon><VisibilityOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>View</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="lead-edit">
        <MenuItem onClick={handleEdit}>
          <ListItemIcon><EditOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
      </Can>
      {typeof onCreateOrder === 'function' && selectedLead?.id && (
        <MenuItem
          onClick={() => {
            onCreateOrder(selectedLead);
            onClose();
          }}
        >
          <ListItemIcon><ShoppingCartOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Create order</ListItemText>
        </MenuItem>
      )}
      <Can permission="lead-status">
        <MenuItem onClick={onOpenStatusDialog}>
          <ListItemIcon><SyncAltOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Change Status</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="lead-assign-user">
        <MenuItem onClick={onOpenAssignDialog}>
          <ListItemIcon><PersonAddAltOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Assign to User</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="shareable-link-create">
        <MenuItem onClick={onOpenShareDialog}>
          <ListItemIcon><LinkOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Add Shareable URL</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="attachment-view">
        <MenuItem onClick={onOpenAttachmentsDialog}>
          <ListItemIcon><AttachFileOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Show All Attachments</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="lead-assigned-users-list">
        <MenuItem onClick={onOpenAssignedUsersDialog}>
          <ListItemIcon><HistoryOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Assigned Users History</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="issue-create">
        <MenuItem onClick={onOpenIssueDialog}>
          <ListItemIcon><ReportProblemOutlinedIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Add An Issue</ListItemText>
        </MenuItem>
      </Can>
      <Can permission="lead-delete">
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}><DeleteOutlineIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Can>
    </Menu>
  );
};

export default LeadActionsMenu;
