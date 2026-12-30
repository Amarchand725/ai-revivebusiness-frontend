import React, { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Container, Typography } from '@mui/material';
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
import { extractPagination } from '../../utils/response';
import { useDeleteServicePlanMutation, useGetServicePlansQuery } from '../../store/api/servicePlansApi';
import { SERVICE_PLANS_CREATE_PATH, SERVICE_PLANS_EDIT_PATH, SERVICE_PLANS_VIEW_PATH } from '../../navigations/path';
import { buildServicePlanRelationParams } from './servicePlanApiHelpers';

const formatPrice = (value) => {
  if (value === undefined || value === null || value === '') return '—';
  const price = Number(value);
  return Number.isNaN(price) ? value : `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const columns = [
  { id: 'name', label: 'Name', field: 'name' },
  { id: 'price', label: 'Price', align: 'right', format: formatPrice },
  { id: 'description', label: 'Description', maxWidth: 360, cellSx: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
  { id: 'status', label: 'Status', renderCell: (row) => <StatusBadge status={row.status?.name} /> },
  { id: 'created_at', label: 'Created At', noWrap: true },
];

const ServicePlans = () => {
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({ page: 1, per_page: 10, total: 0 });
  const queryParams = useMemo(() => ({
    page: pagination.page, per_page: pagination.per_page, paginate: 1, ...buildServicePlanRelationParams(),
  }), [pagination.page, pagination.per_page]);
  const { data, isFetching: loading, error, refetch } = useGetServicePlansQuery(queryParams);
  const [deleteServicePlan, { isLoading: deleting }] = useDeleteServicePlanMutation();
  const rows = useMemo(() => {
    const list = data?.data?.list ?? data?.list ?? (Array.isArray(data?.data) ? data.data : []);
    return Array.isArray(list) ? list : [];
  }, [data]);
  const total = data ? extractPagination(data).total ?? 0 : 0;
  const view = (row) => row.id && navigate(SERVICE_PLANS_VIEW_PATH.replace(':id', row.id));
  const remove = async (row) => {
    try {
      await deleteServicePlan(row.id).unwrap();
      toast.success('Service plan deleted');
    } catch (deleteError) {
      toast.error(deleteError?.data?.message || 'Failed to delete service plan');
    }
  };
  const actions = [
    { id: 'view', label: 'View', icon: <VisibilityIcon fontSize="small" />, permission: 'service-view', onClick: view },
    { id: 'edit', label: 'Edit', icon: <EditIcon fontSize="small" />, permission: 'service-edit', onClick: (row) => navigate(SERVICE_PLANS_EDIT_PATH.replace(':id', row.id)) },
    { id: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" />, permission: 'service-delete', danger: true, confirm: { title: 'Delete service plan?', text: 'This action cannot be undone.', confirmButtonText: 'Delete' }, onClick: remove },
  ];

  return (
    <PageLayout><Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 600 }}>Service Plans</Typography>
        <Can permission="service-create"><Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(SERVICE_PLANS_CREATE_PATH)}>Add Service Plan</Button></Can>
      </Box>
      <Card><CardContent sx={{ p: 0 }}>
        <DataTable columns={columns} rows={rows} loading={loading} error={error} onRetry={refetch}
          emptyMessage="No service plans found" onRowClick={view} rowActions={actions} actionLoading={deleting}
          pagination={{ count: total, page: pagination.page - 1, rowsPerPage: pagination.per_page, rowsPerPageOptions: [5, 10, 25, 50],
            onPageChange: (_, page) => setPagination((current) => ({ ...current, page: page + 1 })),
            onRowsPerPageChange: (event) => setPagination((current) => ({ ...current, page: 1, per_page: parseInt(event.target.value, 10) || 10 })) }} />
      </CardContent></Card>
    </Container></PageLayout>
  );
};

export default ServicePlans;
