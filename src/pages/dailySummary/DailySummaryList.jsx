import React, { useMemo, useRef, useState } from 'react';
import { Box, Button, Container, InputAdornment, Paper, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../../components/layout/PageLayout';
import DataTable from '../../components/common/DataTable';
import Can from '../../components/permissions/Can';
import { useGetDailySummariesQuery, useDeleteDailySummaryMutation, useImportDailySummaryMutation } from '../../store/api';
import { extractList, extractPagination } from '../../utils/response';
import { DAILY_SUMMARY_CREATE_PATH } from '../../navigations/path';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};
const columns = [
  { id: 'agent', label: 'Agent Name', renderCell: (row) => row.agent?.name ?? '—' },
  { id: 'no_of_dials', label: 'No. of Dials', align: 'right' },
  { id: 'answered_calls', label: 'Answered Calls', align: 'right' },
  { id: 'call_duration', label: 'Call Duration', align: 'right' },
  { id: 'interested_leads', label: 'Interested Leads (> 1 Mint)', align: 'right' },
  { id: 'report_date', label: 'Date', format: formatDate, noWrap: true },
  { id: 'assign_number', label: 'Dial From / Assign Number' },
];

const DailySummaryList = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [assignNumberFilter, setAssignNumberFilter] = useState('');
  const fileInputRef = useRef(null);
  const queryParams = useMemo(() => ({
    'relations[]': ['agent'], paginate: 1, page: page + 1, per_page: rowsPerPage,
    ...(search ? { search } : {}), ...(dateFrom ? { date_from: dateFrom } : {}),
    ...(dateTo ? { date_to: dateTo } : {}), ...(assignNumberFilter ? { assigned_number_id: assignNumberFilter } : {}),
  }), [page, rowsPerPage, search, dateFrom, dateTo, assignNumberFilter]);
  const { data, isFetching: fetching, error, refetch } = useGetDailySummariesQuery(queryParams);
  const [deleteDailySummary, { isLoading: deleting }] = useDeleteDailySummaryMutation();
  const [importDailySummary, { isLoading: importing }] = useImportDailySummaryMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? extractList(data);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? (data?.data?.pagination ?? data?.pagination ?? extractPagination(data)).total ?? 0 : 0;
  const getId = (row) => row.id ?? row.uuid;
  const importFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await importDailySummary(formData).unwrap();
      toast.success('Daily summaries imported successfully.');
      setPage(0);
      refetch();
    } catch (importError) {
      toast.error(importError?.data?.message || 'Failed to import file');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  const remove = async (row) => {
    try {
      await deleteDailySummary(getId(row)).unwrap();
      toast.success('Daily summary deleted.');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete daily summary');
    }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'agentCallReport-view', onClick: (row) => navigate(`/daily-summary/view/${getId(row)}`) },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'agentCallReport-edit', onClick: (row) => navigate(`/daily-summary/edit/${getId(row)}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'agentCallReport-delete', danger: true, confirm: { title: 'Delete daily summary?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h5" fontWeight={600}>Call Counters ({total})</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Can permission="agentCallReport-create">
            <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept=".xls,.xlsx,.csv" onChange={importFile} />
            <Button variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => fileInputRef.current?.click()} disabled={importing}>Import Excel</Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(DAILY_SUMMARY_CREATE_PATH)}>Add Daily Summary</Button>
          </Can>
        </Box>
      </Box>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
          <TextField size="small" placeholder="Search..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && (setPage(0), setSearch(searchInput.trim()))}
            sx={{ minWidth: 220 }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }} />
          <Button variant="outlined" onClick={() => { setPage(0); setSearch(searchInput.trim()); }}>Search</Button>
          <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setDateFrom(''); setDateTo(''); setAssignNumberFilter(''); setPage(0); }}>Clear</Button>
        </Box>
      </Paper>
      <DataTable columns={columns} rows={rows} getRowKey={getId} loading={fetching || importing} error={error} onRetry={refetch}
        emptyMessage="No daily summaries found." hasActiveFilters={Boolean(search || dateFrom || dateTo || assignNumberFilter)} rowActions={actions} actionLoading={deleting}
        pagination={{ count: total, page, rowsPerPage, rowsPerPageOptions: [5, 10, 25, 50], onPageChange: (_, value) => setPage(value),
          onRowsPerPageChange: (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); } }} />
    </Container></PageLayout>
  );
};

export default DailySummaryList;
