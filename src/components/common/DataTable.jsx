import React from 'react';
import {
  Box,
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
  Typography,
} from '@mui/material';

/**
 * Shared server-paginated table. Sorting/filtering remain owned by the page so
 * API requests are not duplicated or replaced with client-side pagination.
 */
const DataTable = ({
  columns,
  rows,
  renderRow,
  getRowKey = (row) => row.id,
  loading = false,
  emptyMessage = 'No records found',
  minWidth = 760,
  pagination,
}) => {
  const hasRows = rows.length > 0;
  const columnCount = columns.length;

  return (
    <Box sx={{ position: 'relative' }}>
      {loading && hasRows && <LinearProgress sx={{ position: 'absolute', inset: '0 0 auto', zIndex: 2 }} />}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ maxHeight: { xs: 560, lg: 680 }, overflow: 'auto' }}
      >
        <Table size="small" stickyHeader sx={{ minWidth }} aria-busy={loading}>
          <TableHead>
            <TableRow>
              {columns.map((column) => {
                const config = typeof column === 'string' ? { label: column } : column;
                return (
                  <TableCell
                    key={config.id ?? config.label}
                    align={config.align}
                    sx={{
                      width: config.width,
                      minWidth: config.minWidth,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      bgcolor: 'grey.100',
                      color: 'text.primary',
                      borderBottomColor: 'divider',
                      ...config.sx,
                    }}
                  >
                    {config.label}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody sx={{ opacity: loading && hasRows ? 0.65 : 1 }}>
            {loading && !hasRows ? (
              Array.from({ length: 6 }, (_, rowIndex) => (
                <TableRow key={`loading-${rowIndex}`}>
                  {columns.map((column, columnIndex) => (
                    <TableCell key={`${column.id ?? column.label}-${columnIndex}`}>
                      <Skeleton variant="text" width={`${65 + ((rowIndex + columnIndex) % 4) * 8}%`} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : !hasRows ? (
              <TableRow>
                <TableCell colSpan={columnCount} align="center" sx={{ py: 7 }}>
                  <Typography color="text.secondary">{emptyMessage}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => renderRow(row, index, getRowKey(row, index)))
            )
            }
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
