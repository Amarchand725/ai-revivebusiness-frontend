import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Container, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../../components/layout/PageLayout';
import Can from '../../components/permissions/Can';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { useGetServicesQuery, useDeleteServiceMutation, useApproveServiceMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { SweetAlert } from '../../utils/sweetAlert';
import { buildServiceRelationParams } from './serviceApiHelpers';

const formatChargeUsd = (value) => {
  if (value === undefined || value === null || value === '') return '—';
  const number = Number(value);
  return Number.isNaN(number) ? `$${value}` : `$${number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const parseApproved = (value) => {
  if ([true, 1, '1'].includes(value)) return true;
  if ([false, 0, '0'].includes(value)) return false;
  const normalized = String(value ?? '').trim().toLowerCase();
  if (['yes', 'true', 'approved'].includes(normalized)) return true;
  if (['no', 'false', 'unapproved', 'pending'].includes(normalized)) return false;
  return null;
};
const isApproved = (row) => parseApproved(row.is_approved) === true;

const ServicesList = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canApprove = hasPermission('service-is_approved');
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const queryParams = useMemo(() => ({
    page: pagination.page, per_page: pagination.per_page, paginate: 1,
    ...buildServiceRelationParams(), ...(search ? { search } : {}),
  }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetServicesQuery(queryParams);
  const [deleteService] = useDeleteServiceMutation();
  const [approveService] = useApproveServiceMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/services/view/${row.id}`);

  const approve = async (row) => {
    const result = await SweetAlert.confirm({ title: 'Approve service?', text: `Approve "${row.name ?? 'this service'}"?`, confirmButtonText: 'Approve', icon: 'question' });
    if (!result.isConfirmed) return;
    setActionLoadingId(row.id);
    try {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      await approveService({ id: row.id, data: formData }).unwrap();
      toast.success('Service approved');
    } catch (approveError) {
      toast.error(approveError?.data?.message || 'Failed to approve service');
    } finally {
      setActionLoadingId(null);
    }
  };
  const remove = async (row) => {
    setActionLoadingId(row.id);
    try {
      await deleteService(row.id).unwrap();
      toast.success('Service deleted');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete service');
    } finally {
      setActionLoadingId(null);
    }
  };
  const columns = [
    { id: 'name', label: 'Name', field: 'name' },
    { id: 'internal_charges', label: 'Internal charges', align: 'right', format: formatChargeUsd },
    { id: 'external_charges', label: 'External charges', align: 'right', format: formatChargeUsd },
    { id: 'created_at', label: 'Created at', noWrap: true },
    { id: 'author', label: 'Author', renderCell: (row) => row.author?.name ?? row.author?.username ?? '—' },
    { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status?.name ?? row.status?.label ?? row.status_name} /> },
    { id: 'approved', label: 'Approved', renderCell: (row) => {
      const approved = parseApproved(row.is_approved);
      if (approved === null) return '—';
      if (approved || !canApprove) return <Chip size="small" label={approved ? 'Yes' : 'No'} color={approved ? 'success' : 'warning'} variant={approved ? 'filled' : 'outlined'} />;
      return <Chip size="small" label={actionLoadingId === row.id ? 'Approving…' : 'No'} color="warning" variant="outlined" disabled={actionLoadingId === row.id} onClick={() => approve(row)} sx={{ cursor: 'pointer' }} title="Click to approve this service" />;
    } },
  ];
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'service-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'service-edit', onClick: (row) => navigate(`/services/edit/${row.id}`) },
    { id: 'approve', label: 'Approve', icon: <CheckCircleOutlineIcon fontSize="small" />, permission: 'service-is_approved', visible: (row) => !isApproved(row), onClick: approve },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'service-delete', danger: true, confirm: { title: 'Delete service?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Services</Typography>
        <Can permission="service-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/services/create')}>Add service</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search services..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && (setPagination((current) => ({ ...current, page: 1 })), setSearch(searchInput.trim()))}
          sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={() => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); }}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
          emptyMessage="No services found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={(row) => actionLoadingId === row.id}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50],
            onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
            onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default ServicesList;
