package com.techquarter.workflow.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings", indexes = {
    @Index(name = "idx_employee_departure", columnList = "employee_id, departure_date"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_confirmation", columnList = "confirmation_code"),
    @Index(name = "idx_resource_type", columnList = "resource_type"),
    @Index(name = "idx_departure_date", columnList = "departure_date")
})
@Data
@NoArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Store employee ID directly for fast queries without JOINs
    @Column(name = "employee_id", nullable = false)
    @NotBlank(message = "Employee ID is required")
    private String employeeId;

    // Denormalized employee name for fast display (updated via triggers or application)
    @Column(name = "employee_name")
    private String employeeName;

    // Keep relation for write operations and data integrity
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", insertable = false, updatable = false)
    private Employee employee;

    @Enumerated(EnumType.STRING)
    @Column(name = "resource_type")
    @NotNull(message = "Resource type is required")
    private ResourceType resourceType;

    @NotBlank(message = "Destination is required")
    private String destination;

    @NotNull(message = "Departure date is required")
    @Column(name = "departure_date")
    private LocalDateTime departureDate;

    @Column(name = "return_date")
    private LocalDateTime returnDate;

    @Positive(message = "Traveler count must be positive")
    @Column(name = "traveler_count")
    private Integer travelerCount;

    @Column(name = "cost_center_ref")
    private String costCenterRef;

    @Column(name = "trip_purpose")
    private String tripPurpose;

    @Enumerated(EnumType.STRING)
    private BookingStatus status = BookingStatus.PENDING;

    @Column(name = "estimated_cost")
    private BigDecimal estimatedCost;

    @Column(name = "confirmation_code", unique = true)
    private String confirmationCode;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Hotel-specific fields
    @Column(name = "hotel_name")
    private String hotelName;

    @Column(name = "room_type")
    private String roomType;

    @Column(name = "appointment_date_time")
    private LocalDateTime appointmentDateTime;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
