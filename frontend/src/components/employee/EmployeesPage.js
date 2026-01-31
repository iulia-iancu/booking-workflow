import React, {useCallback, useEffect, useState} from "react";
import axios from "axios";
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PeopleIcon from "@mui/icons-material/People";
import { Link as RouterLink } from "react-router-dom";
import { format, parseISO, isValid as isValidDate } from "date-fns";
import {getDepartment, getEmployeeName} from "../utils/employee.utils";

const formatDate = (value) => {
  if (!value) return "-";
  try {
    const date =
      typeof value === "string" ? parseISO(value) : new Date(value);
    if (!isValidDate(date)) return "-";
    return format(date, "PP p");
  } catch {
    return "-";
  }
};

const useDebounce = (value, delay, callback) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
            callback();
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
};

const debounceTime = 300;

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, debounceTime, () => {
      setPage(0);
    });
    const [page, setPage] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchEmployees = useCallback(async () => {
    setError("");
    setRefreshing(true);
    try {
      // Adjust the endpoint if your API differs
      const res = await axios.get("/api/workflow/employees", {
        params: { page: page + 1, limit: rowsPerPage, search },
      });

      setEmployees(res.data.rows);
      setTotalRows(res.data.count);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to load employees.";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, rowsPerPage, debouncedSearch]);


    useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);


  const handleChangePage = (_evt, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (evt) => {
    setRowsPerPage(parseInt(evt.target.value, 10));
    setPage(0);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Paper elevation={1}>
        <Toolbar
          sx={{
            px: 2,
            gap: 2,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PeopleIcon color="primary" />
            <Typography variant="h6" component="div">
              Employees
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TextField
              size="small"
              placeholder="Search employees"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Tooltip title="Refresh">
              <span>
                <IconButton
                  color="primary"
                  onClick={fetchEmployees}
                  disabled={refreshing}
                  aria-label="refresh"
                >
                  {refreshing ? (
                    <CircularProgress size={20} />
                  ) : (
                    <RefreshIcon />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Toolbar>

        {error ? (
          <Box sx={{ px: 2, pb: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : null}

        <TableContainer>
          <Table size="small" aria-label="employees table">
            <TableHead>
              <TableRow>
                <TableCell width="10%">ID</TableCell>
                <TableCell width="25%">Name</TableCell>
                <TableCell width="25%">Email</TableCell>
                <TableCell width="20%">Department</TableCell>
                <TableCell width="15%">Created</TableCell>
                <TableCell align="right" width="5%">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 6,
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  </TableCell>
                </TableRow>
              ) : employees.length === 0 ? (
                  <TableRow>
                  <TableCell colSpan={6}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 6,
                      }}
                    >
                      <Typography color="text.secondary">
                        No employees found
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                  employees.map((emp) => {
                      const id = emp?.id ?? "";
                  const name = getEmployeeName(emp);
                  const email = emp?.email || "-";
                  const dept = getDepartment(emp);
                  const created = formatDate(emp?.createdAt);

                  return (
                    <TableRow key={id || name}>
                      <TableCell>{id}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{name}</Typography>
                      </TableCell>
                      <TableCell>
                        {email !== "-" ? (
                          <Link href={`mailto:${email}`} underline="hover">
                            {email}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{dept}</TableCell>
                      <TableCell>{created}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="View details">
                          <span>
                            <IconButton
                              size="small"
                              aria-label="view"
                              component={RouterLink}
                              to={`/employees/${id}`}
                              disabled={!id}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={totalRows}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>
    </Container>
  );
};

export default EmployeesPage;