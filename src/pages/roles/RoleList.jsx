import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Container, MenuItem, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../../components/layout/PageLayout';
import Can from '../../components/permissions/Can';
import DataTable from '../../components/common/DataTable';
import { useGetRolesQuery, useDeleteRoleMutation } from '../../store/api';
import { extractList, extractPagination } from '../../utils/response';
import { buildRoleListParams, GUARD_NAME_OPTIONS } from './roleApiHelpers';
import { ROLES_CREATE_PATH } from '../../navigations/path';

const columns = [
  { id: 'name', label: 'Name', field: 'name' },
  { id: 'guard', label: 'Guard', renderCell: (row) => <Chip label={row.guard_name ?? '—'} size="small" variant="outlined" /> },
  { id: 'created_at', label: 'Created at', noWrap: true },
  { id: 'status', label: 'Status', renderCell: (row) => <Chip size="small" icon={row.deleted_at ? <LockIcon /> : <LockOpenIcon />} label={row.deleted_at ? 'Inactive' : 'Active'} color={row.deleted_at ? 'error' : 'success'} variant="outlined" /> },
];

const RoleList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [guardFilter, setGuardFilter] = useState('');
  const queryParams = useMemo(() => buildRoleListParams({
    page: pagination.page, perPage: pagination.per_page, search, guardName: guardFilter, paginate: 1,
  }), [pagination.page, pagination.per_page, search, guardFilter]);
  const { data, isFetching: loading, error, refetch } = useGetRolesQuery(queryParams);
  const [deleteRole, { isLoading: deleting }] = useDeleteRoleMutation();
  const rows = useMemo(() => {
    const list = extractList(data);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const remove = async (row) => {
    try {
      await deleteRole(row.id).unwrap();
      toast.success('Role deleted');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete role');
    }
  };
  const actions = [
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'role-edit', visible: (row) => !row.deleted_at, onClick: (row) => navigate(`/roles/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'role-delete', visible: (row) => !row.deleted_at, danger: true, confirm: (row) => ({ title: 'Delete role?', text: `Remove "${row.name}"? This cannot be undone.`, confirmButtonText: 'Delete' }), onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Roles</Typography>
        <Can permission="role-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(ROLES_CREATE_PATH)}>Add role</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search roles..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && (setPagination((current) => ({ ...current, page: 1 })), setSearch(searchInput.trim()))}
          sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <TextField size="small" select label="Guard" value={guardFilter} onChange={(event) => { setGuardFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} sx={{ minWidth: 140 }}>
          <MenuItem value="">All</MenuItem>
          {GUARD_NAME_OPTIONS.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
        </TextField>
        <Button variant="outlined" onClick={() => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); }}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setGuardFilter(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
          emptyMessage="No roles found" hasActiveFilters={Boolean(search || guardFilter)} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50],
            onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
            onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default RoleList;
