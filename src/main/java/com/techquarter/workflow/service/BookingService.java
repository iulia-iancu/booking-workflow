package com.techquarter.workflow.service;

import com.techquarter.workflow.dto.*;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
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
    public List<BookingProjection> searchBookingOptions(BookingSearchRequest request) {
        // This would typically integrate with external APIs for real flight/hotel data
        // For demo purposes, we'll return mock search results
        return bookingRepository.searchBookings(
            request.resourceType(),
            request.destination(),
            request.departureDate(),
            request.returnDate()
        );
    }

    public Booking createBooking(CreateBookingRequest request) {
        Employee employee = employeeRepository.findById(request.employeeId())
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with ID: " + request.employeeId()));

            // Validate booking dates using Instant for timezone-agnostic checks
            Instant now = Instant.now();
            if (request.departureDate().toInstant().isBefore(now)) {
                throw new IllegalArgumentException("Departure date cannot be in the past");
            }

            if (request.returnDate() != null && request.returnDate().toInstant().isBefore(request.departureDate().toInstant())) {
                throw new IllegalArgumentException("Return date cannot be before departure date");
            }

            Booking booking = new Booking();
            booking.setEmployee(employee);
            booking.setResourceType(request.resourceType());
            booking.setDestination(request.destination());
            // Convert to UTC LocalDateTime for persistence
            booking.setDepartureDate(LocalDateTime.ofInstant(request.departureDate().toInstant(), ZoneOffset.UTC));
            booking.setReturnDate(request.returnDate() != null ? LocalDateTime.ofInstant(request.returnDate().toInstant(), ZoneOffset.UTC) : null);
            booking.setTravelerCount(request.travelerCount());
            booking.setCostCenterRef(request.costCenterRef());
            booking.setTripPurpose(request.tripPurpose());
            booking.setStatus(BookingStatus.PENDING);
            booking.setConfirmationCode(generateConfirmationCode());

            // Hotel-specific fields
            if (request.resourceType() == ResourceType.HOTEL) {
                booking.setHotelName(request.hotelName());
                booking.setRoomType(request.roomType());
                booking.setAppointmentDateTime(
                    request.appointmentDateTime() != null ? LocalDateTime.ofInstant(request.appointmentDateTime().toInstant(), ZoneOffset.UTC) : null
                );
        }

        // Mock pricing calculation
        booking.setEstimatedCost(calculateEstimatedCost(request));
        booking.setEmployeeId(employee.getEmployeeId());
        booking.setEmployeeName(employee.getLastName() + " " + employee.getFirstName());


        return bookingRepository.save(booking);
    }





    public Booking createHotelAppointment(CreateBookingRequest request) {
        if (request.resourceType() != ResourceType.HOTEL) {
            throw new IllegalArgumentException("Hotel appointment can only be created for hotel bookings");
        }

        if (request.appointmentDateTime() == null) {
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

        if (request.resourceType() == ResourceType.FLIGHT) {
            baseCost = BigDecimal.valueOf(800.00);
        } else if (request.resourceType() == ResourceType.HOTEL) {
            baseCost = BigDecimal.valueOf(200.00);
        }

        // Multiply by traveler count
        if (request.travelerCount() != null && request.travelerCount() > 0) {
            baseCost = baseCost.multiply(BigDecimal.valueOf(request.travelerCount()));
        }

        return baseCost;
    }

    public Page<BookingSummary> getBookings(String search, int page, int limit) {
        Pageable pageable = PageRequest.of(page, limit, Sort.by("departureDate").descending());
        String pattern = (search == null || search.isBlank()) ? null : "%" + search + "%";
        return bookingRepository.findAllSummaries(pattern, pageable);
    }
}
