import React, { useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  LinearProgress,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Toolbar,
  Typography,
} from '@mui/material';
import DataTableRowActions from './DataTableRowActions';

const getValue = (row, field) => {
  if (typeof field === 'function') return field(row);
  if (!field) return undefined;
  return String(field).split('.').reduce((value, key) => value?.[key], row);
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (React.isValidElement(value)) return value;
  if (typeof value === 'object') return value.name ?? value.label ?? value.value ?? '—';
  return String(value);
};

/**
 * Reusable Material UI table. Pages own API requests and may use either fully
 * configured columns or the backwards-compatible renderRow escape hatch.
 */
const DataTable = ({
  columns,
  rows,
  renderRow,
  getRowKey = (row) => row.id ?? row.uuid,
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'No records found',
  noResultsMessage = 'No records match your search or filters',
  hasActiveFilters = false,
  minWidth = 760,
  pagination,
  sort,
  onSort,
  rowActions,
  maxInlineActions = 1,
  actionLoading,
  onRowClick,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions,
  toolbar,
  tableProps = {},
}) => {
  const visibleColumns = useMemo(
    () => columns
      .map((column) => (typeof column === 'string' ? { id: column, label: column } : column))
      .filter((column) => !(typeof column.visible === 'function' ? !column.visible(rows) : column.visible === false)),
    [columns, rows]
  );
  const extraColumns = (rowActions ? 1 : 0) + (selectable ? 1 : 0);
  const columnCount = visibleColumns.length + extraColumns;
  const hasRows = rows.length > 0;
  const rowKeys = rows.map((row, index) => getRowKey(row, index));
  const allSelected = hasRows && rowKeys.every((key) => selectedIds.includes(key));
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? [] : rowKeys);
  };

  const toggleRow = (key) => {
    if (!onSelectionChange) return;
    onSelectionChange(selectedIds.includes(key)
      ? selectedIds.filter((selectedKey) => selectedKey !== key)
      : [...selectedIds, key]);
  };

  const renderCell = (column, row, index) => {
    const value = getValue(row, column.field ?? column.id);
    const content = column.renderCell
      ? column.renderCell(row, value, index)
      : column.format
        ? column.format(value, row, index)
        : displayValue(value);
    return (
      <TableCell
        key={column.id ?? column.label}
        align={column.align}
        sx={{
          maxWidth: column.maxWidth,
          ...(column.noWrap ? { whiteSpace: 'nowrap' } : {}),
          ...column.cellSx,
          ...column.responsiveSx,
        }}
      >
        {content}
      </TableCell>
    );
  };

  return (
    <Box sx={{ position: 'relative' }}>
      {loading && hasRows && <LinearProgress sx={{ position: 'absolute', inset: '0 0 auto', zIndex: 3 }} />}
      {(toolbar || (selectable && selectedIds.length > 0)) && (
        <Toolbar sx={{ gap: 1, px: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
          {selectable && selectedIds.length > 0 ? (
            <>
              <Typography variant="subtitle2" sx={{ flex: 1 }}>{selectedIds.length} selected</Typography>
              {bulkActions}
            </>
          ) : toolbar}
        </Toolbar>
      )}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ maxHeight: { xs: 560, lg: 680 }, overflow: 'auto', WebkitOverflowScrolling: 'touch' }}
      >
        <Table size="small" stickyHeader sx={{ minWidth }} aria-busy={loading} {...tableProps}>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox" sx={{ bgcolor: 'grey.100' }}>
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleAll}
                    inputProps={{ 'aria-label': 'Select all rows on this page' }}
                  />
                </TableCell>
              )}
              {visibleColumns.map((config) => {
                const sortable = Boolean(config.sortable && onSort);
                const active = sort?.field === (config.sortField ?? config.field ?? config.id);
                return (
                  <TableCell
                    key={config.id ?? config.label}
                    align={config.align}
                    sortDirection={active ? sort.direction : false}
                    sx={{
                      width: config.width,
                      minWidth: config.minWidth,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      bgcolor: 'grey.100',
                      color: 'text.primary',
                      borderBottomColor: 'divider',
                      ...config.sx,
                      ...config.responsiveSx,
                    }}
                  >
                    {sortable ? (
                      <TableSortLabel
                        active={active}
                        direction={active ? sort.direction : 'asc'}
                        onClick={() => onSort(config.sortField ?? config.field ?? config.id)}
                      >
                        {config.label}
                      </TableSortLabel>
                    ) : config.label}
                  </TableCell>
                );
              })}
              {rowActions && (
                <TableCell align="center" sx={{ width: 80, bgcolor: 'grey.100', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody sx={{ opacity: loading && hasRows ? 0.65 : 1 }}>
            {loading && !hasRows ? (
              Array.from({ length: 6 }, (_, rowIndex) => (
                <TableRow key={`loading-${rowIndex}`}>
                  {selectable && <TableCell><Skeleton variant="rectangular" width={20} height={20} /></TableCell>}
                  {visibleColumns.map((column, columnIndex) => (
                    <TableCell key={`${column.id ?? column.label}-${columnIndex}`}>
                      <Skeleton variant="text" width={`${65 + ((rowIndex + columnIndex) % 4) * 8}%`} />
                    </TableCell>
                  ))}
                  {rowActions && <TableCell><Skeleton variant="circular" width={28} height={28} /></TableCell>}
                </TableRow>
              ))
            ) : error && !hasRows ? (
              <TableRow>
                <TableCell colSpan={columnCount} sx={{ p: 2 }}>
                  <Alert
                    severity="error"
                    action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Retry</Button>}
                  >
                    {typeof error === 'string' ? error : error?.data?.message || error?.message || 'Unable to load records'}
                  </Alert>
                </TableCell>
              </TableRow>
            ) : !hasRows ? (
              <TableRow>
                <TableCell colSpan={columnCount} align="center" sx={{ py: 7 }}>
                  <Typography color="text.secondary">{hasActiveFilters ? noResultsMessage : emptyMessage}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => {
                const key = getRowKey(row, index);
                if (renderRow) return renderRow(row, index, key);
                return (
                  <TableRow
                    key={key}
                    hover
                    selected={selectable && selectedIds.includes(key)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    sx={{ cursor: onRowClick ? 'pointer' : 'default', '& .MuiTableCell-root': { py: 1.25 } }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox" onClick={(event) => event.stopPropagation()}>
                        <Checkbox
                          size="small"
                          checked={selectedIds.includes(key)}
                          onChange={() => toggleRow(key)}
                          inputProps={{ 'aria-label': `Select row ${index + 1}` }}
                        />
                      </TableCell>
                    )}
                    {visibleColumns.map((column) => renderCell(column, row, index))}
                    {rowActions && (
                      <TableCell align="center" onClick={(event) => event.stopPropagation()} sx={{ whiteSpace: 'nowrap' }}>
                        <DataTableRowActions
                          row={row}
                          actions={typeof rowActions === 'function' ? rowActions(row) : rowActions}
                          maxInline={maxInlineActions}
                          loading={typeof actionLoading === 'function' ? actionLoading(row) : actionLoading}
                        />
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {pagination && (
        <TablePagination
          component="div"
          count={pagination.count}
          page={pagination.page}
          onPageChange={pagination.onPageChange}
          rowsPerPage={pagination.rowsPerPage}
          onRowsPerPageChange={pagination.onRowsPerPageChange}
          rowsPerPageOptions={pagination.rowsPerPageOptions ?? [10, 25, 50, 100]}
          labelRowsPerPage="Rows per page"
          showFirstButton
          showLastButton
          disabled={loading && !hasRows}
        />
      )}
    </Box>
  );
};

export default DataTable;
