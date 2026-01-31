import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Flight as FlightIcon,
  Hotel as HotelIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

function Dashboard() {
  const navigate = useNavigate();
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
  });

  useEffect(() => {
    fetchUpcomingBookings();
  }, []);

  const fetchUpcomingBookings = async () => {
    try {
      // For demo purposes, using a mock employee ID
      const mockEmployeeId = 'EMP9876';
      const response = await axios.get(`/api/workflow/employee/${mockEmployeeId}/upcoming-bookings`);

      if (response.data.success) {
        setUpcomingBookings(response.data.bookings);

        // Calculate stats
        const total = response.data.bookings.length;
        const pending = response.data.bookings.filter(b => b.status === 'PENDING').length;
        const confirmed = response.data.bookings.filter(b => b.status === 'CONFIRMED').length;

        setStats({
          totalBookings: total,
          pendingBookings: pending,
          confirmedBookings: confirmed,
        });
      }
    } catch (error) {
      console.error('Error fetching upcoming bookings:', error);
      // Don't show error toast on component mount for demo
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'success';
      case 'PENDING': return 'warning';
      case 'CANCELLED': return 'error';
      default: return 'default';
    }
  };

  const quickActions = [
    {
      title: 'Register Employee',
      description: 'Add a new employee to the system',
      icon: <PeopleIcon fontSize="large" />,
      action: () => navigate('/register-employee'),
      color: '#4CAF50',
    },
    {
      title: 'Search Bookings',
      description: 'Find available flights and hotels',
      icon: <DashboardIcon fontSize="large" />,
      action: () => navigate('/search-bookings'),
      color: '#2196F3',
    },
    {
      title: 'Create Booking',
      description: 'Make a new reservation',
      icon: <FlightIcon fontSize="large" />,
      action: () => navigate('/create-booking'),
      color: '#FF9800',
    },
    {
      title: 'View All Bookings',
      description: 'See all your bookings',
      icon: <HotelIcon fontSize="large" />,
      action: () => navigate('/bookings'),
      color: '#9C27B0',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Bookings
              </Typography>
              <Typography variant="h4">
                {stats.totalBookings}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: '#fff3e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Pending Bookings
              </Typography>
              <Typography variant="h4">
                {stats.pendingBookings}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: '#e8f5e8' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Confirmed Bookings
              </Typography>
              <Typography variant="h4">
                {stats.confirmedBookings}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" gutterBottom>
        Quick Actions
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {quickActions.map((action, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              sx={{ 
                height: '100%', 
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                },
              }}
              onClick={action.action}
            >
              <CardContent sx={{ textAlign: 'center' }}>
                <Box sx={{ color: action.color, mb: 2 }}>
                  {action.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {action.title}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {action.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Upcoming Bookings */}
      <Typography variant="h5" gutterBottom>
        Upcoming Bookings
      </Typography>
      <Paper sx={{ mt: 2 }}>
        {upcomingBookings.length > 0 ? (
          <List>
            {upcomingBookings.slice(0, 5).map((booking, index) => (
              <ListItem key={index} divider>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1">
                        {booking.destination} - {booking.resourceType}
                      </Typography>
                      <Chip 
                        label={booking.status} 
                        color={getStatusColor(booking.status)}
                        size="small"
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        Departure: {formatDate(booking.departureDate)}
                      </Typography>
                      {booking.confirmationCode && (
                        <Typography variant="body2" color="textSecondary">
                          Confirmation: {booking.confirmationCode}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="textSecondary">
              No upcoming bookings found. Create your first booking to get started!
            </Typography>
            <Button
              variant="contained"
              sx={{ mt: 2 }}
              onClick={() => navigate('/create-booking')}
            >
              Create Booking
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default Dashboard;
