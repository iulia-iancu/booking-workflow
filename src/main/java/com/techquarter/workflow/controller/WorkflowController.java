package com.techquarter.workflow.controller;

import com.techquarter.workflow.dto.BookingSearchRequest;
import com.techquarter.workflow.dto.CreateBookingRequest;
import com.techquarter.workflow.dto.EmployeeRegistrationRequest;
import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.service.BookingService;
import com.techquarter.workflow.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow")
@CrossOrigin(origins = "*")
public class WorkflowController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private BookingService bookingService;

    @PostMapping("/register-employee")
    public ResponseEntity<?> registerEmployee(@Valid @RequestBody EmployeeRegistrationRequest request) {
        try {
            Employee employee = employeeService.registerEmployee(request);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Employee registered successfully",
                "employee", employee
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Internal server error occurred"
            ));
        }
    }

    @PostMapping("/search-booking-options")
    public ResponseEntity<?> searchBookingOptions(@Valid @RequestBody BookingSearchRequest request) {
        try {
            List<Booking> searchResults = bookingService.searchBookingOptions(request);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Search completed successfully",
                "results", searchResults,
                "count", searchResults.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Error occurred while searching booking options"
            ));
        }
    }

    @PostMapping("/create-booking")
    public ResponseEntity<?> createBooking(@Valid @RequestBody CreateBookingRequest request) {
        try {
            Booking booking = bookingService.createBooking(request);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Booking created successfully",
                "booking", booking,
                "confirmationCode", booking.getConfirmationCode()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Internal server error occurred"
            ));
        }
    }

    @PostMapping("/create-hotel-appointment")
    public ResponseEntity<?> createHotelAppointment(@Valid @RequestBody CreateBookingRequest request) {
        try {
            Booking booking = bookingService.createHotelAppointment(request);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Hotel appointment created successfully",
                "booking", booking,
                "confirmationCode", booking.getConfirmationCode()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Internal server error occurred"
            ));
        }
    }

    @GetMapping("/employee/{employeeId}/bookings")
    public ResponseEntity<?> getEmployeeBookings(@PathVariable String employeeId) {
        try {
            List<Booking> bookings = bookingService.getEmployeeBookings(employeeId);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "bookings", bookings,
                "count", bookings.size()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Error occurred while retrieving bookings"
            ));
        }
    }

    @GetMapping("/employee/{employeeId}/upcoming-bookings")
    public ResponseEntity<?> getUpcomingBookings(@PathVariable String employeeId) {
        try {
            List<Booking> bookings = bookingService.getUpcomingBookings(employeeId);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "bookings", bookings,
                "count", bookings.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Error occurred while retrieving upcoming bookings"
            ));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "TechQuarter Workflow Service",
            "timestamp", System.currentTimeMillis()
        ));
    }
}
