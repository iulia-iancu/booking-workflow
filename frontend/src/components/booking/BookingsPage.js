import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import BookOnlineIcon from "@mui/icons-material/BookOnline";
import { Link as RouterLink } from "react-router-dom";
import { format, parseISO, isValid as isValidDate } from "date-fns";
import {getEmployeeName} from "../utils/employee.utils";

const parseDate = (value) => {
  if (!value) return null;
  const d = typeof value === "string" ? parseISO(value) : new Date(value);
  return isValidDate(d) ? d : null;
};

const formatDate = (value, pattern = "PP p") => {
  const d = parseDate(value);
  return d ? format(d, pattern) : "-";
};

const getResourceType = (b) => (b?.resourceType || b?.type || "-");

const getStatus = (b) => (b?.status || "-");

const getRouteOrLocation = (b) => {
  const type = (getResourceType(b) || "").toUpperCase();
  const origin = b?.origin || b?.from || "";
  const destination = b?.destination || b?.to || "";
  const hotel = b?.hotel || b?.location || b?.city || "";
  if (type === "FLIGHT") {
    if (origin || destination) return [origin, destination].filter(Boolean).join(" → ");
  }
  if (type === "CAR" || type === "TRAIN") {
    if (origin || destination) return [origin, destination].filter(Boolean).join(" → ");
  }
  return hotel || "-";
};

const getDateSummary = (b) => {
  const type = (getResourceType(b) || "").toUpperCase();
  const dep = b?.departureDate || b?.departAt || b?.startDate;
  const ret = b?.returnDate || b?.returnAt || b?.endDate;
  const appt = b?.appointmentDateTime || b?.appointmentAt;

  if (appt) {
    return formatDate(appt);
  }
  if (dep && ret) {
    return `${formatDate(dep)} — ${formatDate(ret)}`;
  }
  if (dep) return formatDate(dep);
  if (ret) return formatDate(ret);
  return "-";
};

const getCost = (b) => {
  const c =
    b?.totalCost ??
    b?.price ??
    b?.amount ??
    (b?.cost && typeof b.cost === "object" ? b.cost.total : undefined);
  if (c == null) return "-";
  try {
    const num = Number(c);
    if (Number.isFinite(num)) return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(num);
  } catch {
    // fall through
  }
  return String(c);
};

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [totalRows, setTotalRows] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchBookings = useCallback(async () => {
    setError("");
    setRefreshing(true);
    try {
      // Adjust the endpoint if your API differs
      const res = await axios.get("/api/workflow/bookings", {
        params: { page: page + 1, limit: rowsPerPage, search },
      });

      setBookings(res.data.rows);
      setTotalRows(res.data.count);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to load bookings.";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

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
            <BookOnlineIcon color="primary" />
            <Typography variant="h6" component="div">
              Bookings
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TextField
              size="small"
              placeholder="Search bookings"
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
                  onClick={fetchBookings}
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
          <Table size="small" aria-label="bookings table">
            <TableHead>
              <TableRow>
                <TableCell width="10%">ID</TableCell>
                <TableCell width="22%">Traveler</TableCell>
                <TableCell width="10%">Type</TableCell>
                <TableCell width="20%">Route/Location</TableCell>
                <TableCell width="18%">Date(s)</TableCell>
                <TableCell width="10%">Status</TableCell>
                <TableCell width="10%">Cost</TableCell>
                <TableCell align="right" width="5%">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8}>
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
              ) : bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 6,
                      }}
                    >
                      <Typography color="text.secondary">
                        No bookings found
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                bookings.map((b) => {
                  const id = b?.id ?? "";
                  const traveler = b.employeeName;
                  const email = b.employeeEmail;
                  const type = getResourceType(b);
                  const status = getStatus(b);
                  const routeLoc = getRouteOrLocation(b);
                  const dateSummary = getDateSummary(b);
                  const cost = getCost(b);

                  return (
                    <TableRow key={id || `${traveler}-${dateSummary}`}>
                      <TableCell>{id}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{traveler}</Typography>
                        {email ? (
                          <Typography variant="caption" color="text.secondary">
                            <Link href={`mailto:${email}`} underline="hover">
                              {email}
                            </Link>
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell>{type}</TableCell>
                      <TableCell>{routeLoc}</TableCell>
                      <TableCell>{dateSummary}</TableCell>
                      <TableCell>{status}</TableCell>
                      <TableCell>{cost}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="View details">
                          <span>
                            <IconButton
                              size="small"
                              aria-label="view"
                              component={RouterLink}
                              to={`/bookings/${id}`}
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

export default BookingsPage;
