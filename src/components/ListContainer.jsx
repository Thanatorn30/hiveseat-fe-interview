"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Box,
  Paper,
  Pagination,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

function DefaultStatusCell({ value }) {
  const isActive = Boolean(value);
  return (
    <Chip
      label={isActive ? "Activo" : "Inactivo"}
      size="small"
      color={isActive ? "primary" : "error"}
      variant={isActive ? "filled" : "filled"}
      sx={{ borderRadius: 1.5, fontSize: 12, height: 24 }}
    />
  );
}

function ListContainer({
  rowsData = [],
  columns,
  path,
  onAction = () => {},
  onDelete = () => {},
}) {
  const tableColumns =
    Array.isArray(columns) && columns.length > 0 ? columns : defaultColumns;
  const [page, setPage] = useState(1);
  const handlePageChange = (_event, value) => setPage(value);
  const router = useRouter();
  return (
    <Paper elevation={0} sx={{ width: "100%", overflow: "hidden" }}>
      <Box style={{ width: "100%" }}>
        <Table size="medium" sx={{ "& th, & td": { fontSize: 14 } }}>
          {/* Header */}
          <TableHead>
            <TableRow>
              {tableColumns.map((col) => (
                <TableCell key={col.id} sx={{ color: "text.secondary" }}>
                  {col.header}
                </TableCell>
              ))}
              <TableCell
                align="center"
                sx={{ color: "text.secondary", width: 120 }}
              >
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          {/* Body */}
          <TableBody style={{ height: "100%" }}>
            {rowsData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={tableColumns.length + 1}
                  align="center"
                  sx={{ py: 6, color: "text.disabled" }}
                >
                  No records
                </TableCell>
              </TableRow>
            ) : (
              rowsData.map((row, idx) => (
                <TableRow key={row.id ?? idx} hover>
                  {tableColumns.map((col) => {
                    const cellContent = col.render
                      ? col.render(row)
                      : col.accessor
                      ? col.accessor(row)
                      : col.data
                      ? row[col.data]
                      : row[col.id];
                    return <TableCell key={col.id}>{cellContent}</TableCell>;
                  })}
                  <TableCell align="center">
                    <IconButton
                      aria-label="edit"
                      size="small"
                      onClick={() => router.push(`${path}?id=${row.id}`)}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="delete"
                      size="small"
                      color="error"
                      onClick={() => onDelete && onDelete(row)}
                    >
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Box>
      <div className="d-flex justify-content-end mt-3">
        <Pagination
          count={10}
          page={page}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
        />
      </div>
    </Paper>
  );
}

export default ListContainer;
