import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Container, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import DataTable from '../../components/common/DataTable';
import { useGetPaymentErrorsQuery } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { buildPaymentErrorRelationParams } from './paymentErrorApiHelpers';
import { getInvoiceCustomId, getLeadName, getErrorMessage, formatCreatedAt } from './paymentErrorRowMappers';

const columns = [
  { id: 'invoice', label: 'Invoice custom ID', renderCell: (row) => <Box component="span" sx={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{getInvoiceCustomId(row)}</Box> },
  { id: 'lead', label: 'Lead name', renderCell: (row) => getLeadName(row) },
  { id: 'error', label: 'Error', maxWidth: 320, renderCell: (row) => <Typography variant="body2" noWrap title={getErrorMessage(row)}>{getErrorMessage(row)}</Typography> },
  { id: 'created', label: 'Created at', noWrap: true, renderCell: (row) => formatCreatedAt(row) },
];

const PaymentErrorList = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const queryParams = useMemo(() => ({
    page: pagination.page,
    per_page: pagination.per_page,
    paginate: 1,
    ...buildPaymentErrorRelationParams(),
    ...(search ? { search } : {}),
  }), [pagination.page, pagination.per_page, search]);
  const { data, isFetching: loading, error, refetch } = useGetPaymentErrorsQuery(queryParams);
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;

  const view = (row) => row.id && navigate(`/payment-errors/view/${row.id}`);
  const clear = () => {
    setSearchInput('');
    setSearch('');
    setPagination((current) => ({ ...current, page: 1 }));
  };

  return (
    <PageLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, color: 'primary.main', fontWeight: 600 }}>Payment errors</Typography>
        <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
          <TextField size="small" placeholder="Search…" value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && (setPagination((current) => ({ ...current, page: 1 })), setSearch(searchInput.trim()))}
            sx={{ minWidth: 260 }} InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }} />
          <Button variant="outlined" onClick={() => { setPagination((current) => ({ ...current, page: 1 })); setSearch(searchInput.trim()); }}>Search</Button>
          <Button variant="text" onClick={clear}>Clear</Button>
        </Box>
        <Card><CardContent sx={{ p: 0 }}>
          <DataTable
            columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
            emptyMessage="No payment errors found" hasActiveFilters={Boolean(search)}
            onRowClick={view}
            rowActions={[{ id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'payment-error-view', onClick: view }]}
            pagination={{
              count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page,
              rowsPerPageOptions: [5, 10, 25, 50],
              onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
              onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })),
            }}
          />
        </CardContent></Card>
      </Container>
    </PageLayout>
  );
};

export default PaymentErrorList;
