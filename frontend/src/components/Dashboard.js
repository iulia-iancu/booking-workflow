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
import {routes} from "../api/external";

function Dashboard() {
  const navigate = useNavigate();
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    upcommingResponse: 0,
  });

  useEffect(() => {
    fetchUpcomingBookings();
  }, []);

  const fetchUpcomingBookings = async () => {
    try {
        const totalResponsePromise = axios.get(routes.bookings.getAll, {
            params: {
                page: 1,
                key: 'departureDate'
            }
        });
        const upcommingResponse = await axios.get(routes.bookings.getAll, {
            params: {
                page: 1,
                key: 'departureDate',
                start: new Date().toISOString(),
                limit: 1,
            }
        });
        const totalResponse = await totalResponsePromise;
      setUpcomingBookings(totalResponse.data.rows);

      setStats({
          totalBookings: totalResponse.data.count,
          upcommingResponse: upcommingResponse.data.count,
      });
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
    // {
    //   title: 'Search Bookings',
    //   description: 'Find available flights and hotels',
    //   icon: <DashboardIcon fontSize="large" />,
    //   action: () => navigate('/search-bookings'),
    //   color: '#2196F3',
    // },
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
                        Upcomming Bookings
                    </Typography>
                    <Typography variant="h4">
                        {stats.upcommingResponse}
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
          <Grid item xs={12} sm={6} md={4} key={index}>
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
    </Box>
  );
}

export default Dashboard;
