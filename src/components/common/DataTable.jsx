import React, { useState } from 'react'
import { Box, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination } from '@mui/material'

export default function DataTable({ columns, data = [], loading = false, emptyMessage = 'No data found.', rowsPerPageOptions = [10, 25, 50] }) {
  const [page, setPage]               = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[0])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={36} />
      </Box>
    )
  }

  // Searching or deleting can leave fewer pages than the one being viewed
  const safePage = Math.min(page, Math.max(0, Math.ceil(data.length / rowsPerPage) - 1))
  const paginated = data.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage)

  return (
    <Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.key} sx={{ width: col.width }}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} sx={{ textAlign: 'center', py: 8, color: 'text.disabled' }}>
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {data.length > rowsPerPageOptions[0] && (
        <TablePagination
          component="div"
          count={data.length}
          page={safePage}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0) }}
          rowsPerPageOptions={rowsPerPageOptions}
          sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 0 }}
        />
      )}
    </Box>
  )
}
