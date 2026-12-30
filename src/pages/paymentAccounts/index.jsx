import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, CardContent, Container, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageLayout from '../../components/layout/PageLayout';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useDeletePaymentAccountMutation, useGetPaymentAccountsQuery } from '../../store/api';
import { extractPagination } from '../../utils/response';
import { PAYMENT_ACCOUNTS_EDIT_PATH, PAYMENT_ACCOUNTS_VIEW_PATH } from '../../navigations/path';

const columns = [
  { id: 'name', label: 'Account Name', field: 'name' },
  { id: 'descriptor', label: 'Descriptor', field: 'descriptor' },
  { id: 'daily_limit', label: 'Daily Limit', align: 'right' },
  { id: 'monthly_limit', label: 'Monthly Limit', align: 'right' },
  { id: 'max_allowed', label: 'Max Allowed', align: 'right' },
  { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status} /> },
  { id: 'created_at', label: 'Created At', noWrap: true },
];

const PaymentAccounts = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const queryParams = useMemo(() => ({
    page: pagination.page,
    per_page: pagination.per_page,
    paginate: 1,
  }), [pagination.page, pagination.per_page]);
  const { data, isFetching: loading, error, refetch } = useGetPaymentAccountsQuery(queryParams);
  const [deletePaymentAccount, { isLoading: deleting }] = useDeletePaymentAccountMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const pag = extractPagination(data);
    setPagination((current) => ({ ...current, total: pag.total ?? 0 }));
  }, [data]);

  const handleDelete = useCallback(async (row) => {
    try {
      await deletePaymentAccount(row.id).unwrap();
      toast.success('Payment account deleted successfully');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete payment account');
    }
  }, [deletePaymentAccount]);

  const actions = useMemo(() => [
    {
      id: 'view', label: 'View', tooltip: 'View payment account', icon: <VisibilityIcon fontSize="small" />,
      permission: 'payment-account-view',
      onClick: (row) => navigate(PAYMENT_ACCOUNTS_VIEW_PATH.replace(':id', row.id)),
    },
    {
      id: 'edit', label: 'Edit', tooltip: 'Edit payment account', icon: <EditIcon fontSize="small" />,
      permission: 'payment-account-edit',
      onClick: (row) => navigate(PAYMENT_ACCOUNTS_EDIT_PATH.replace(':id', row.id)),
    },
    {
      id: 'delete', label: 'Delete', tooltip: 'Delete payment account', icon: <DeleteOutlineIcon fontSize="small" />,
      permission: 'payment-account-delete', danger: true, divider: true,
      confirm: (row) => ({ title: 'Delete payment account?', text: `Delete "${row.name || 'this payment account'}"? This action cannot be undone.`, confirmButtonText: 'Delete' }),
      onClick: handleDelete,
    },
  ], [navigate, handleDelete]);

  return (
    <PageLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, color: 'primary.main', fontWeight: 600 }}>Payments Accounts</Typography>
        <Card><CardContent sx={{ p: 0 }}>
          <DataTable
            columns={columns}
            rows={rows}
            loading={loading}
            error={error}
            onRetry={refetch}
            emptyMessage="No payment accounts found"
            rowActions={actions}
            actionLoading={deleting}
            pagination={{
              count: pagination.total,
              page: pagination.page - 1,
              rowsPerPage: pagination.per_page,
              rowsPerPageOptions: [5, 10, 25, 50],
              onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
              onRowsPerPageChange: (event) => setPagination((current) => ({
                ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10,
              })),
            }}
          />
        </CardContent></Card>
      </Container>
    </PageLayout>
  );
};

export default PaymentAccounts;
