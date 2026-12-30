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
import { alpha } from '@mui/material/styles';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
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
    <Box
      sx={(theme) => ({
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
        boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.04)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.035)}`,
      })}
    >
      {loading && hasRows && <LinearProgress sx={{ position: 'absolute', inset: '0 0 auto', zIndex: 4, height: 3 }} />}
      {(toolbar || (selectable && selectedIds.length > 0)) && (
        <Toolbar
          sx={(theme) => ({
            gap: 1,
            px: { xs: 1.5, sm: 2.5 },
            py: 1,
            minHeight: 60,
            flexWrap: 'wrap',
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: alpha(theme.palette.primary.main, 0.025),
          })}
        >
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
        sx={{
          maxHeight: { xs: 560, lg: 680 },
          overflow: 'auto',
          WebkitOverflowScrolling: 'touch',
          borderRadius: 0,
          boxShadow: 'none',
          scrollbarWidth: 'thin',
          scrollbarColor: 'action.active transparent',
        }}
      >
        <Table size="small" stickyHeader sx={{ minWidth }} aria-busy={loading} {...tableProps}>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox" sx={{ bgcolor: 'grey.50' }}>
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
                      height: 52,
                      py: 1.25,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      letterSpacing: '0.035em',
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      bgcolor: 'grey.50',
                      color: 'text.secondary',
                      borderBottom: '1px solid',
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
                <TableCell
                  align="center"
                  sx={{
                    width: 80,
                    height: 52,
                    bgcolor: 'grey.50',
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '0.035em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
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
                <TableCell colSpan={columnCount} align="center" sx={{ py: 8, px: 2 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.25 }}>
                    <Box
                      sx={(theme) => ({
                        display: 'grid',
                        placeItems: 'center',
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                      })}
                    >
                      {hasActiveFilters
                        ? <SearchOffOutlinedIcon fontSize="medium" />
                        : <InboxOutlinedIcon fontSize="medium" />}
                    </Box>
                    <Typography variant="subtitle1" fontWeight={650} color="text.primary">
                      {hasActiveFilters ? noResultsMessage : emptyMessage}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {hasActiveFilters
                        ? 'Try changing or clearing your filters to see more records.'
                        : 'Records will appear here when they are available.'}
                    </Typography>
                  </Box>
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
                    sx={{
                      cursor: onRowClick ? 'pointer' : 'default',
                      transition: 'background-color 140ms ease, box-shadow 140ms ease',
                      '& .MuiTableCell-root': {
                        height: 58,
                        py: 1.25,
                        px: { xs: 1.25, sm: 2 },
                        color: 'text.secondary',
                        fontSize: '0.875rem',
                        borderBottomColor: 'divider',
                      },
                      '&:hover .MuiTableCell-root': { color: 'text.primary' },
                      '&:last-child .MuiTableCell-root': { borderBottom: 0 },
                      '&:focus-within': { boxShadow: (theme) => `inset 3px 0 0 ${theme.palette.primary.main}` },
                    }}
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
          sx={{
            px: { xs: 1, sm: 2 },
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '& .MuiTablePagination-toolbar': {
              minHeight: 60,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              justifyContent: { xs: 'center', sm: 'flex-end' },
              rowGap: 0.5,
              px: { xs: 0.5, sm: 2 },
            },
            '& .MuiTablePagination-selectLabel': {
              fontSize: '0.8125rem',
              color: 'text.secondary',
            },
            '& .MuiTablePagination-displayedRows': {
              fontSize: '0.8125rem',
              color: 'text.secondary',
            },
            '& .MuiTablePagination-actions': { ml: { xs: 0, sm: 2 } },
          }}
        />
      )}
    </Box>
  );
};

export default DataTable;
