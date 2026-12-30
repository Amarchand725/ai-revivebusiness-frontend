import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Container, TextField, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../../components/layout/PageLayout';
import Can from '../../components/permissions/Can';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useGetTaskTypesQuery, useDeleteTaskTypeMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildTaskTypeRelationParams } from './taskTypeApiHelpers';

const columns = [
  { id: 'name', label: 'Name', field: 'name', noWrap: true },
  { id: 'color', label: 'Color', renderCell: (row) => {
    const value = row.color?.trim();
    if (!value) return '—';
    const hex = value.startsWith('#') ? value : `#${value}`;
    const valid = /^#[0-9A-Fa-f]{6,8}$/.test(hex);
    return <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box sx={{ width: 22, height: 22, borderRadius: 0.5, border: '1px solid', borderColor: 'divider', bgcolor: valid ? hex : 'grey.300' }} /><Typography variant="body2">{hex}</Typography></Box>;
  } },
  { id: 'description', label: 'Description', maxWidth: 280, renderCell: (row) => <Tooltip title={row.description ?? ''}><Typography variant="body2" noWrap>{row.description || '—'}</Typography></Tooltip> },
  { id: 'parent', label: 'Parent', field: 'parent.name' },
  { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status?.name ?? row.status?.label} /> },
  { id: 'author', label: 'Author', renderCell: (row) => row.author?.name ?? row.author?.username ?? '—' },
  { id: 'created_at', label: 'Created', noWrap: true },
];

const TaskTypeList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({ page: pagination.page, per_page: pagination.per_page, paginate: 1, ...buildTaskTypeRelationParams(), ...(search ? { search } : {}) }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetTaskTypesQuery(queryParams);
  const [deleteTaskType, { isLoading: deleting }] = useDeleteTaskTypeMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/task-types/view/${row.id}`);
  const remove = async (row) => {
    try { await deleteTaskType(row.id).unwrap(); toast.success('Task type deleted'); }
    catch (deleteError) { toast.error(deleteError?.data?.message || 'Failed to delete task type'); }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'task-type-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'task-type-edit', onClick: (row) => navigate(`/task-types/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'task-type-delete', danger: true, confirm: { title: 'Delete task type?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];
  const applySearch = () => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); };
  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Task types</Typography>
        <Can permission="task-type-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/task-types/create')}>Add task type</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search task types..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && applySearch()} sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={applySearch}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch} emptyMessage="No task types found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50], onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })), onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default TaskTypeList;
