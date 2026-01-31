package com.techquarter.workflow.controller;

import com.techquarter.workflow.dto.*;
import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.service.BookingService;
import com.techquarter.workflow.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/workflow")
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
            List<BookingProjection> searchResults = bookingService.searchBookingOptions(request);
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



    @GetMapping("/employees")
    public ResponseEntity<?> getAllEmployees(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int limit,
        @RequestParam(required = false) String search
    ) {
        try {
            Page<Employee> employeesPage = employeeService.getEmployees(search, page, limit);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "rows", employeesPage.getContent(),
                "countPage", employeesPage.getNumberOfElements(),
                "page", employeesPage.getNumber(),
                "limit", employeesPage.getSize(),
                "totalPages", employeesPage.getTotalPages(),
                "count", employeesPage.getTotalElements()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Error occurred while retrieving employees"
            ));
        }
    }


    @GetMapping("/bookings")
    public ResponseEntity<?> getBookings(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int limit,
        @RequestParam(required = false) String search
    ) {
        try {
            Page<BookingSummary> bookingsPage = bookingService.getBookings(search, page, limit);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "rows", bookingsPage.getContent(),
                "countPage", bookingsPage.getNumberOfElements(),
                "page", bookingsPage.getNumber(),
                "limit", bookingsPage.getSize(),
                "totalPages", bookingsPage.getTotalPages(),
                "count", bookingsPage.getTotalElements()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "success", false,
                "message", "Error occurred while retrieving bookings"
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
