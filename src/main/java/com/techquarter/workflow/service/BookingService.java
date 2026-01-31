package com.techquarter.workflow.service;

import com.techquarter.workflow.dto.BookingSearchRequest;
import com.techquarter.workflow.dto.CreateBookingRequest;
import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.BookingStatus;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.model.ResourceType;
import com.techquarter.workflow.repository.BookingRepository;
import com.techquarter.workflow.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Cacheable(value = "bookingSearchResults", key = "#request.hashCode()")
    public List<Booking> searchBookingOptions(BookingSearchRequest request) {
        // This would typically integrate with external APIs for real flight/hotel data
        // For demo purposes, we'll return mock search results
        return bookingRepository.searchBookings(
            request.getResourceType(),
            request.getDestination(),
            request.getDepartureDate(),
            request.getReturnDate()
        );
    }

    public Booking createBooking(CreateBookingRequest request) {
        Employee employee = employeeRepository.findById(request.getEmployeeId())
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with ID: " + request.getEmployeeId()));

        // Validate booking dates
        if (request.getDepartureDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Departure date cannot be in the past");
        }

        if (request.getReturnDate() != null && request.getReturnDate().isBefore(request.getDepartureDate())) {
            throw new IllegalArgumentException("Return date cannot be before departure date");
        }

        Booking booking = new Booking();
        booking.setEmployee(employee);
        booking.setResourceType(request.getResourceType());
        booking.setDestination(request.getDestination());
        booking.setDepartureDate(request.getDepartureDate());
        booking.setReturnDate(request.getReturnDate());
        booking.setTravelerCount(request.getTravelerCount());
        booking.setCostCenterRef(request.getCostCenterRef());
        booking.setTripPurpose(request.getTripPurpose());
        booking.setStatus(BookingStatus.PENDING);
        booking.setConfirmationCode(generateConfirmationCode());

        // Hotel-specific fields
        if (request.getResourceType() == ResourceType.HOTEL) {
            booking.setHotelName(request.getHotelName());
            booking.setRoomType(request.getRoomType());
            booking.setAppointmentDateTime(request.getAppointmentDateTime());
        }

        // Mock pricing calculation
        booking.setEstimatedCost(calculateEstimatedCost(request));

        return bookingRepository.save(booking);
    }

    public List<Booking> getEmployeeBookings(String employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with ID: " + employeeId));

        return bookingRepository.findByEmployee(employee);
    }

    public List<Booking> getUpcomingBookings(String employeeId) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime futureDate = now.plusMonths(6);

        return bookingRepository.findUpcomingBookingsByEmployee(employeeId, now, futureDate);
    }

    public Booking updateBookingStatus(Long bookingId, BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new IllegalArgumentException("Booking not found with ID: " + bookingId));

        booking.setStatus(status);
        return bookingRepository.save(booking);
    }

    public Booking createHotelAppointment(CreateBookingRequest request) {
        if (request.getResourceType() != ResourceType.HOTEL) {
            throw new IllegalArgumentException("Hotel appointment can only be created for hotel bookings");
        }

        if (request.getAppointmentDateTime() == null) {
            throw new IllegalArgumentException("Appointment date/time is required for hotel appointments");
        }

        return createBooking(request);
    }

    private String generateConfirmationCode() {
        return "TQ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private BigDecimal calculateEstimatedCost(CreateBookingRequest request) {
        // Mock pricing calculation
        BigDecimal baseCost = BigDecimal.valueOf(500.00);

        if (request.getResourceType() == ResourceType.FLIGHT) {
            baseCost = BigDecimal.valueOf(800.00);
        } else if (request.getResourceType() == ResourceType.HOTEL) {
            baseCost = BigDecimal.valueOf(200.00);
        }

        // Multiply by traveler count
        if (request.getTravelerCount() != null && request.getTravelerCount() > 0) {
            baseCost = baseCost.multiply(BigDecimal.valueOf(request.getTravelerCount()));
        }

        return baseCost;
    }
}
