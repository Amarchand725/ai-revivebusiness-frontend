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
import { useGetTaskCategoriesQuery, useDeleteTaskCategoryMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildTaskCategoryRelationParams } from './taskCategoryApiHelpers';

const columns = [
  { id: 'name', label: 'Name', field: 'name', noWrap: true },
  { id: 'description', label: 'Description', maxWidth: 320, renderCell: (row) => <Tooltip title={row.description ?? ''}><Typography variant="body2" noWrap>{row.description || '—'}</Typography></Tooltip> },
  { id: 'parent', label: 'Parent', field: 'parent.name' },
  { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status?.name ?? row.status?.label} /> },
  { id: 'author', label: 'Author', renderCell: (row) => row.author?.name ?? row.author?.username ?? '—' },
  { id: 'created_at', label: 'Created', noWrap: true },
];

const TaskCategoryList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({ page: pagination.page, per_page: pagination.per_page, paginate: 1, ...buildTaskCategoryRelationParams(), ...(search ? { search } : {}) }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetTaskCategoriesQuery(queryParams);
  const [deleteTaskCategory, { isLoading: deleting }] = useDeleteTaskCategoryMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/task-categories/view/${row.id}`);
  const remove = async (row) => {
    try { await deleteTaskCategory(row.id).unwrap(); toast.success('Task category deleted'); }
    catch (deleteError) { toast.error(deleteError?.data?.message || 'Failed to delete task category'); }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'task-category-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'task-category-edit', onClick: (row) => navigate(`/task-categories/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'task-category-delete', danger: true, confirm: { title: 'Delete task category?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];
  const applySearch = () => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); };
  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Task categories</Typography>
        <Can permission="task-category-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/task-categories/create')}>Add task category</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search categories..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && applySearch()} sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={applySearch}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch} emptyMessage="No task categories found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50], onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })), onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default TaskCategoryList;
