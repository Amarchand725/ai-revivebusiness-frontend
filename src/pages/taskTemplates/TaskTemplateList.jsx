import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Container, TextField, Tooltip, Typography } from '@mui/material';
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
import { useGetTaskTemplatesQuery, useDeleteTaskTemplateMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildTaskTemplateRelationParams } from './taskTemplateApiHelpers';

const priorityColor = (priority) => ({ high: 'error', medium: 'warning', low: 'success' })[String(priority || '').toLowerCase()] || 'default';
const columns = [
  { id: 'title', label: 'Title', maxWidth: 260, renderCell: (row) => <Tooltip title={row.title ?? ''}><Typography variant="body2" noWrap>{row.title || '—'}</Typography></Tooltip> },
  { id: 'priority', label: 'Priority', renderCell: (row) => <Chip size="small" label={row.priority ?? '—'} color={priorityColor(row.priority)} variant="outlined" /> },
  { id: 'description', label: 'Description', maxWidth: 340, renderCell: (row) => <Tooltip title={row.description ?? ''}><Typography variant="body2" noWrap>{row.description || '—'}</Typography></Tooltip> },
  { id: 'author', label: 'Author', renderCell: (row) => row.author?.name ?? row.author?.username ?? '—' },
  { id: 'created_at', label: 'Created', noWrap: true },
];

const TaskTemplateList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({ page: pagination.page, per_page: pagination.per_page, paginate: 1, sort_by: 'id', sort_direction: 'desc', ...buildTaskTemplateRelationParams(), ...(search ? { search } : {}) }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetTaskTemplatesQuery(queryParams);
  const [deleteTaskTemplate, { isLoading: deleting }] = useDeleteTaskTemplateMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/task-templates/view/${row.id}`);
  const remove = async (row) => {
    try { await deleteTaskTemplate(row.id).unwrap(); toast.success('Task template deleted'); }
    catch (deleteError) { toast.error(deleteError?.data?.message || 'Failed to delete task template'); }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'task-template-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'task-template-edit', onClick: (row) => navigate(`/task-templates/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'task-template-delete', danger: true, confirm: { title: 'Delete task template?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];
  const applySearch = () => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); };
  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Task templates</Typography>
        <Can permission="task-template-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/task-templates/create')}>Add task template</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search task templates..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && applySearch()} sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={applySearch}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch} emptyMessage="No task templates found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50], onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })), onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default TaskTemplateList;
