package com.techquarter.workflow.dto;

import com.techquarter.workflow.model.ResourceType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.OffsetDateTime;

public record CreateBookingRequest(
    @NotBlank(message = "Employee ID is required")
    String employeeId,

    @NotNull(message = "Resource type is required")
    ResourceType resourceType,

    @NotBlank(message = "Destination is required")
    String destination,

    @NotNull(message = "Departure date is required")
    @Future(message = "Departure date must be in the future")
    OffsetDateTime departureDate,

    @Future(message = "Return date must be in the future")
    OffsetDateTime returnDate,

    @Positive(message = "Traveler count must be positive")
    Integer travelerCount,

    String costCenterRef,

    String tripPurpose,

    // Hotel-specific fields
    String hotelName,
    String roomType,
    OffsetDateTime appointmentDateTime
) {}
