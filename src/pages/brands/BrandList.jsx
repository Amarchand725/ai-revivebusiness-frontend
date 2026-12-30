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
import { useGetBrandsQuery, useDeleteBrandMutation } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildBrandRelationParams } from './brandApiHelpers';

const columns = [
  { id: 'name', label: 'Name', field: 'name' },
  { id: 'type', label: 'Type', field: 'type', cellSx: { textTransform: 'lowercase' } },
  { id: 'url', label: 'URL', maxWidth: 280, renderCell: (row) => <Box title={row.url || ''} sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.url || '—'}</Box> },
  { id: 'category', label: 'Category', renderCell: (row) => row.brandCategory?.name ?? row.brand_category?.name ?? '—' },
  { id: 'account', label: 'Payment account', renderCell: (row) => row.payment_accounts?.[0]?.name ?? 'null' },
  { id: 'invoice_limit', label: 'Invoice limit' },
];

const BrandList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({
    page: pagination.page, per_page: pagination.per_page, paginate: 1,
    ...buildBrandRelationParams(), ...(search ? { search } : {}),
  }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetBrandsQuery(queryParams);
  const [deleteBrand, { isLoading: deleting }] = useDeleteBrandMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(`/brands/view/${row.id}`);
  const remove = async (row) => {
    try {
      await deleteBrand(row.id).unwrap();
      toast.success('Brand deleted');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete brand');
    }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'brand-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'brand-edit', onClick: (row) => navigate(`/brands/edit/${row.id}`) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'brand-delete', danger: true, confirm: { title: 'Delete brand?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Brands</Typography>
        <Can permission="brand-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/brands/create')}>Add brand</Button></Can>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField size="small" placeholder="Search brands..." value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && (setPagination((current) => ({ ...current, page: 1 })), setSearch(searchInput.trim()))}
          sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
        <Button variant="outlined" onClick={() => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); }}>Search</Button>
        <Button variant="text" onClick={() => { setSearchInput(''); setSearch(''); setPagination((current) => ({ ...current, page: 1 })); }}>Clear</Button>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
          emptyMessage="No brands found" hasActiveFilters={Boolean(search)} onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50],
            onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
            onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default BrandList;
