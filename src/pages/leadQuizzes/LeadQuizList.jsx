import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Container, TextField, Typography } from '@mui/material';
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
import { useGetLeadQuizzesQuery, useDeleteLeadQuizMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildLeadQuizRelationParams } from './leadQuizApiHelpers';

const columns = [
  { id: 'question', label: 'Question', field: 'question', maxWidth: 420 },
  { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status?.name ?? row.status?.label ?? row.status_name} /> },
  { id: 'author', label: 'Author', renderCell: (row) => row.author?.name ?? row.author?.username ?? '—' },
  { id: 'created_at', label: 'Created at', noWrap: true },
];

const LeadQuizList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({
    page: pagination.page, per_page: pagination.per_page, paginate: 1,
    ...buildLeadQuizRelationParams(), ...(search ? { search } : {}),
  }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetLeadQuizzesQuery(queryParams);
  const [deleteLeadQuiz, { isLoading: deleting }] = useDeleteLeadQuizMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/lead-quizzes/view/${row.id}`);
  const remove = async (row) => {
    try {
      await deleteLeadQuiz(row.id).unwrap();
      toast.success('Lead quiz deleted');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete lead quiz');
    }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'lead-quiz-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'lead-quiz-edit', onClick: (row) => navigate(`/lead-quizzes/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'lead-quiz-delete', danger: true, confirm: { title: 'Delete lead quiz?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Lead Quizzes</Typography>
        <Can permission="lead-quiz-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/lead-quizzes/create')}>Add lead quiz</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search lead quizzes..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && (setPagination((current) => ({ ...current, page: 1 })), setSearch(searchInput.trim()))}
          sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={() => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); }}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
          emptyMessage="No lead quizzes found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50],
            onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
            onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default LeadQuizList;
