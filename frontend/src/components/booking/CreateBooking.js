import React, {useState, useCallback} from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
    Autocomplete,
} from '@mui/material';
import { BookOnline as BookingIcon, Flight as FlightIcon, Hotel as HotelIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import {routes} from "../../api/external";

function CreateBooking() {
  const [loading, setLoading] = useState(false);
  const [resourceType, setResourceType] = useState('');
  const [departureDate, setDepartureDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState(null);
  const [appointmentDateTime, setAppointmentDateTime] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [employeeId, setEmployeeId] = useState(null);

    const debounce = (func, wait) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    };

    const debouncedSearch = useCallback(
        debounce(async (query) => {
            try {
                const response = await axios.get(routes.employees.getAll, {
                    params: { page: 0, limit: 20, search: query }
                });
                setEmployees(response.data.rows);
            } catch (error) {
                console.error('Error fetching employees:', error);
            }
        }, 300),
        []
    );

    const { register, handleSubmit, formState: { errors }, reset, watch } = useForm();

  const watchResourceType = watch('resourceType');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const bookingData = {
        ...data,
        departureDate: departureDate.toISOString(),
        returnDate: returnDate ? returnDate.toISOString() : null,
        appointmentDateTime: appointmentDateTime ? appointmentDateTime.toISOString() : null,
        travelerCount: parseInt(data.travelerCount) || 1,
        employeeId: selectedEmployee?.employeeId
      };

      const endpoint = data.resourceType === 'HOTEL' && appointmentDateTime
        ? routes.bookings.createHotelAppointment
        : routes.bookings.createBooking;

      const response = await axios.post(endpoint, bookingData);

      if (response.status > 299 && response.status < 500) {
        toast.error(response.data.message || 'Booking creation failed');
      } else {
        toast.success(`Booking created successfully!`);
          reset();
          setDepartureDate(new Date());
          setReturnDate(null);
          setAppointmentDateTime(null);
          setResourceType('');
      }
    } catch (error) {
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('An error occurred while creating the booking');
      }
      console.error('Booking creation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResourceTypeChange = (event) => {
    const value = event.target.value;
      setResourceType(value);
      register('resourceType').onChange(event);

      // Reset hotel-specific fields when switching away from hotel
    if (value !== 'HOTEL') {
      setAppointmentDateTime(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <BookingIcon sx={{ mr: 1, fontSize: '2rem' }} />
        <Typography variant="h4">
          Create New Booking
        </Typography>
      </Box>

      {createdBooking && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="h6">Booking Created Successfully!</Typography>
          <Typography>Confirmation Code: <strong>{createdBooking.confirmationCode}</strong></Typography>
          <Typography>Destination: {createdBooking.destination}</Typography>
          <Typography>Status: <Chip label={createdBooking.status} color="warning" size="small" /></Typography>
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                  <Autocomplete
                      fullWidth
                      options={employees}
                      getOptionLabel={(employee) => `${employee.firstName} ${employee.lastName}`}
                      isOptionEqualToValue={(option, value) => option.employeeId === value.employeeId}

                      onChange={(event, value) => {
                          if (value) {
                              setSelectedEmployee(value);
                              register('employeeId').onChange({target: {value: value.employeeId}});
                          }
                      }}
                      onInputChange={(event, newInputValue, reason) => {
                          if (reason === 'input') {
                              setSearchQuery(newInputValue);
                              debouncedSearch(newInputValue);
                          }
                      }}
                      renderInput={(params) => (
                          <TextField
                              {...params}
                              label="Employee"
                              required
                              error={!!errors.employeeId}
                              helperText={errors.employeeId?.message}
                          />
                      )}
                  />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Resource Type</InputLabel>
                  <Select
                    label="Resource Type"
                    {...register('resourceType', { required: 'Resource type is required' })}
                    value={resourceType}
                    onChange={handleResourceTypeChange}
                    error={!!errors.resourceType}
                  >
                    <MenuItem value="FLIGHT">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <FlightIcon sx={{ mr: 1 }} />
                        Flight
                      </Box>
                    </MenuItem>
                    <MenuItem value="HOTEL">
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <HotelIcon sx={{ mr: 1 }} />
                        Hotel
                      </Box>
                    </MenuItem>
                    <MenuItem value="CAR_RENTAL">Car Rental</MenuItem>
                    <MenuItem value="CONFERENCE_ROOM">Conference Room</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Destination"
                  {...register('destination', { required: 'Destination is required' })}
                  error={!!errors.destination}
                  helperText={errors.destination?.message}
                  placeholder="e.g., NYC, London, Paris"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Traveler Count"
                  type="number"
                  {...register('travelerCount', { 
                    required: 'Traveler count is required',
                    min: { value: 1, message: 'Must be at least 1' },
                    max: { value: 10, message: 'Maximum 10 travelers' },
                  })}
                  error={!!errors.travelerCount}
                  helperText={errors.travelerCount?.message}
                  defaultValue="1"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                  <Box sx={{position: 'relative', zIndex: 1001}}>
                  <Typography variant="subtitle1" gutterBottom>
                    Departure Date & Time *
                  </Typography>
                  <DatePicker
                      
                    selected={departureDate}
                    onChange={(date) => setDepartureDate(date)}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    minDate={new Date()}
                    customInput={
                      <TextField 
                        fullWidth 
                        variant="outlined" 
                        required
                      />
                    }
                  />
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                  <Box sx={{position: 'relative', zIndex: 1000}}>
                  <Typography variant="subtitle1" gutterBottom>
                    Return Date & Time
                  </Typography>
                  <DatePicker
                    selected={returnDate}
                    onChange={(date) => setReturnDate(date)}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    minDate={departureDate}
                    isClearable
                    placeholderText="Optional - Select return date"
                    customInput={
                      <TextField 
                        fullWidth 
                        variant="outlined"
                      />
                    }
                  />
                </Box>
              </Grid>

              {/* Hotel-specific fields */}
              {watchResourceType === 'HOTEL' && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Hotel Name"
                      {...register('hotelName')}
                      placeholder="e.g., Marriott, Hilton"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Room Type</InputLabel>
                      <Select
                        label="Room Type"
                        {...register('roomType')}
                        defaultValue=""
                      >
                        <MenuItem value="STANDARD">Standard Room</MenuItem>
                        <MenuItem value="DELUXE">Deluxe Room</MenuItem>
                        <MenuItem value="SUITE">Suite</MenuItem>
                        <MenuItem value="EXECUTIVE">Executive Room</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12}>
                      <Box sx={{position: 'relative', zIndex: 1000}}>
                      <Typography variant="subtitle1" gutterBottom>
                        Appointment Date & Time (Optional)
                      </Typography>
                      <DatePicker
                        selected={appointmentDateTime}
                        onChange={(date) => setAppointmentDateTime(date)}
                        showTimeSelect
                        dateFormat="MMMM d, yyyy h:mm aa"
                        minDate={new Date()}
                        isClearable
                        placeholderText="Select appointment time"
                        customInput={
                          <TextField 
                            fullWidth 
                            variant="outlined"
                            helperText="For hotel check-in or special arrangements"
                          />
                        }
                      />
                    </Box>
                  </Grid>
                </>
              )}

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Cost Center Reference"
                  {...register('costCenterRef')}
                  placeholder="e.g., CC-456"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Trip Purpose"
                  multiline
                  rows={3}
                  {...register('tripPurpose')}
                  placeholder="e.g., Client meeting - Acme Corp, Conference attendance"
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    startIcon={<BookingIcon />}
                    size="large"
                  >
                    {loading ? 'Creating Booking...' : 'Create Booking'}
                  </Button>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => {
                      reset();
                      setDepartureDate(new Date());
                      setReturnDate(null);
                      setAppointmentDateTime(null);
                      setResourceType('');
                      setCreatedBooking(null);
                    }}
                    disabled={loading}
                  >
                    Clear Form
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Box sx={{ mt: 3 }}>
        <Typography variant="body2" color="textSecondary">
          <strong>Note:</strong> All bookings are initially created with "PENDING" status and will be processed by our booking team.
          You will receive a confirmation code that you can use to track your booking status.
        </Typography>
      </Box>
    </Box>
  );
}

export default CreateBooking;
