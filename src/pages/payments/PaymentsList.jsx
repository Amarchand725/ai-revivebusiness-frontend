import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  TableCell,
  TableRow,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import PageLayout from '../../components/layout/PageLayout';
import Can from '../../components/permissions/Can';
import { useGetPaymentsQuery, useUpdatePaymentStatusMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { toast } from 'react-toastify';
import { buildPaymentRelationParams, buildPaymentStatusFormData } from './paymentApiHelpers';
import PaymentStatusChangeDialog from './PaymentStatusChangeDialog';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import {
  getLeadNameDisplay,
  getLeadEmailDisplay,
  getLeadPhoneDisplay,
  getPaymentTypeLabel,
  getGatewayIdDisplay,
  getTransactionIdDisplay,
  getAmountDisplay,
  getTimeDisplay,
  getStatusDisplay,
  getClientIpDisplay,
  getBrandDisplay,
  getAccountDescriptorDisplay,
  canChangePaymentStatus,
} from './paymentRowMappers';

const PaymentsList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusPayment, setStatusPayment] = useState(null);

  const queryParams = useMemo(
    () => ({
      page: pagination.page,
      per_page: pagination.per_page,
      paginate: 1,
      ...buildPaymentRelationParams(),
      ...(search ? { search } : {}),
    }),
    [pagination.page, pagination.per_page, search]
  );

  const { data, isFetching: loading, error } = useGetPaymentsQuery(queryParams);
  const [updatePaymentStatus, { isLoading: statusSubmitting }] =
    useUpdatePaymentStatusMutation();

  const rows = useMemo(() => {
    const list =
      data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const pag = extractPagination(data);
    setPagination((p) => ({ ...p, total: pag.total ?? 0 }));
  }, [data]);

  useEffect(() => {
    if (error) toast.error(error?.data?.message || 'Failed to load payments');
  }, [error]);

  const handleChangePage = (_, newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage + 1 }));
  };

  const handleChangeRowsPerPage = (event) => {
    const per = parseInt(event.target.value, 10) || 10;
    setPagination((prev) => ({ ...prev, page: 1, per_page: per }));
  };

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    setSearch(searchInput.trim());
  };

  const handleOpenMenu = (e, row) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    setSelectedRow(row);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const goView = () => {
    const id = selectedRow?.id;
    handleCloseMenu();
    if (id) navigate(`/payments/view/${id}`);
  };

  const openStatusChange = () => {
    const row = selectedRow;
    handleCloseMenu();
    if (!row?.id || !canChangePaymentStatus(row)) return;
    setStatusPayment(row);
    setStatusDialogOpen(true);
  };

  const closeStatusDialog = () => {
    setStatusDialogOpen(false);
    setStatusPayment(null);
  };

  const handleStatusSubmit = async (payload) => {
    if (!statusPayment?.id) return;
    try {
      const fd = buildPaymentStatusFormData(payload);
      await updatePaymentStatus({ id: statusPayment.id, data: fd }).unwrap();
      toast.success('Payment status updated');
      closeStatusDialog();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update payment status');
    }
  };

  const cellMono = { fontFamily: 'monospace', fontSize: '0.8125rem' };

  return (
    <PageLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, color: 'primary.main', fontWeight: 600 }}>
          Payments
        </Typography>

        <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search payments..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            sx={{ minWidth: 260 }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          <Button variant="outlined" onClick={handleSearch}>
            Search
          </Button>
          <Button
            variant="text"
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
          >
            Clear
          </Button>
        </Box>

        <Card>
          <CardContent sx={{ p: 0 }}>
            <DataTable
              columns={[
                { id: 'name', label: 'Name' },
                { id: 'email', label: 'Email' },
                { id: 'phone', label: 'Phone' },
                { id: 'brand', label: 'Brand' },
                { id: 'account', label: 'Account descriptor' },
                { id: 'type', label: 'Payment type' },
                { id: 'gateway', label: 'Gateway' },
                { id: 'transaction', label: 'Transaction ID' },
                { id: 'amount', label: 'Amount' },
                { id: 'time', label: 'Time' },
                { id: 'status', label: 'Status' },
                { id: 'ip', label: 'Client IP' },
                { id: 'actions', label: 'Actions', align: 'center', width: 72 },
              ]}
              rows={rows}
              loading={loading}
              emptyMessage="No payments found"
              minWidth={1600}
              pagination={{
                count: pagination.total,
                page: pagination.page - 1,
                rowsPerPage: pagination.per_page,
                onPageChange: handleChangePage,
                onRowsPerPageChange: handleChangeRowsPerPage,
              }}
              renderRow={(row) => (
                <TableRow
                  key={row.id}
                  hover
                  onClick={() => row.id && navigate(`/payments/view/${row.id}`)}
                  sx={{ cursor: row.id ? 'pointer' : 'default' }}
                  aria-label="View payment"
                >
                  <TableCell>{getLeadNameDisplay(row)}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{getLeadEmailDisplay(row)}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{getLeadPhoneDisplay(row)}</TableCell>
                  <TableCell>{getBrandDisplay(row)}</TableCell>
                  <TableCell>{getAccountDescriptorDisplay(row)}</TableCell>
                  <TableCell>{getPaymentTypeLabel(row)}</TableCell>
                  <TableCell sx={cellMono}>{getGatewayIdDisplay(row)}</TableCell>
                  <TableCell sx={cellMono}>{getTransactionIdDisplay(row)}</TableCell>
                  <TableCell>${getAmountDisplay(row)}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{getTimeDisplay(row)}</TableCell>
                  <TableCell><StatusBadge status={getStatusDisplay(row)} /></TableCell>
                  <TableCell sx={cellMono}>{getClientIpDisplay(row)}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()} align="center">
                    <IconButton size="small" onClick={(e) => handleOpenMenu(e, row)} aria-label="Payment actions">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              )}
            />
          </CardContent>
        </Card>
      </Container>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Can permission="payment-view">
          <MenuItem onClick={goView}>
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View</ListItemText>
          </MenuItem>
        </Can>
        <Can permission="payment-edit">
          {selectedRow && canChangePaymentStatus(selectedRow) && (
            <MenuItem onClick={openStatusChange}>
              <ListItemIcon>
                <SyncAltIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Change status</ListItemText>
            </MenuItem>
          )}
        </Can>
      </Menu>

      <PaymentStatusChangeDialog
        open={statusDialogOpen}
        payment={statusPayment}
        onClose={closeStatusDialog}
        onSubmit={handleStatusSubmit}
        submitting={statusSubmitting}
      />
    </PageLayout>
  );
};

export default PaymentsList;
