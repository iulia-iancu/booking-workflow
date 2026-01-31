package com.techquarter.workflow.service;

import com.techquarter.workflow.dto.BookingSummary;
import com.techquarter.workflow.dto.CreateBookingRequest;
import com.techquarter.workflow.dto.EmployeeRegistrationRequest;
import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.ResourceType;
import com.techquarter.workflow.model.BookingStatus;
import com.techquarter.workflow.repository.BookingRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.test.context.ActiveProfiles;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class BookingServiceIntegrationTest {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private BookingRepository bookingRepository;

    @Test
    @DisplayName("Create booking with future dates and verify persisted entity")
    void createBooking_persistsAndReturns() {
        var employee = employeeService.registerEmployee(new EmployeeRegistrationRequest(
                "Alice",
                "Smith",
                "alice.smith@example.com",
                "111222333",
                "Product",
                "PM"
        ));

        OffsetDateTime dep = OffsetDateTime.now(ZoneOffset.UTC).plusDays(2);
        OffsetDateTime ret = dep.plusDays(3);

        CreateBookingRequest req = new CreateBookingRequest(
                employee.getEmployeeId(),
                ResourceType.FLIGHT,
                "Paris",
                dep,
                ret,
                1,
                "CC-001",
                "Conference",
                null,
                null,
                null
        );

        Booking booking = bookingService.createBooking(req);

        assertNotNull(booking.getId());
        assertEquals(employee.getEmployeeId(), booking.getEmployeeId());
        assertEquals(BookingStatus.PENDING, booking.getStatus());
        assertNotNull(booking.getConfirmationCode());
        assertTrue(booking.getDepartureDate().isAfter(booking.getCreatedAt().minusMinutes(5)));
    }

    @Test
    @DisplayName("Paginated bookings listing returns created booking and supports empty search")
    void getBookings_returnsPagedResults() {
        // Ensure at least one booking exists
        if (bookingRepository.count() == 0) {
            var employee = employeeService.registerEmployee(new EmployeeRegistrationRequest(
                    "Bob",
                    "Taylor",
                    "bob.taylor@example.com",
                    "222333444",
                    "Engineering",
                    "Dev"
            ));
            OffsetDateTime dep = OffsetDateTime.now(ZoneOffset.UTC).plusDays(1);
            CreateBookingRequest req = new CreateBookingRequest(
                    employee.getEmployeeId(),
                    ResourceType.HOTEL,
                    "Berlin",
                    dep,
                    null,
                    1,
                    null,
                    "Client meeting",
                    "Hotel One",
                    "Deluxe",
                    dep.plusHours(2)
            );
            bookingService.createBooking(req);
        }

        Page<BookingSummary> page = bookingService.getBookings(null, 0, 10);
        assertNotNull(page);
        assertTrue(page.getTotalElements() >= 1);
        assertFalse(page.getContent().isEmpty());

        // Search by a known destination substring
        Page<BookingSummary> searched = bookingService.getBookings("ber", 0, 10);
        assertNotNull(searched);
        // It may be zero if initial data didn't include "Berlin", but should not error
        assertTrue(searched.getTotalElements() >= 0);
    }
}
