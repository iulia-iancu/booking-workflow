import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Dashboard from './components/Dashboard';
import EmployeeRegistration from './components/employee/EmployeeRegistration';
// import BookingSearch from './components/BookingSearch';
import CreateBooking from './components/booking/CreateBooking';
// import BookingList from './components/BookingList';
import Layout from './components/Layout';
import EmployeesPage from "./components/employee/EmployeesPage";
import BookingsPage from "./components/booking/BookingsPage";

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/register-employee" element={<EmployeeRegistration />} />
            {/*<Route path="/search-bookings" element={<BookingSearch />} />*/}
            <Route path="/create-booking" element={<CreateBooking />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
          </Routes>
        </Layout>
      </Router>
      <ToastContainer position="top-right" autoClose={5000} />
    </ThemeProvider>
  );
}

export default App;
