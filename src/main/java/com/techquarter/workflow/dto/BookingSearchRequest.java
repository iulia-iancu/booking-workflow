package com.techquarter.workflow.dto;

import com.techquarter.workflow.model.ResourceType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record BookingSearchRequest(
    @NotNull(message = "Resource type is required")
    ResourceType resourceType,
    String destination,

    LocalDateTime departureDate,

    LocalDateTime returnDate,

    Integer travelerCount,

    String priceRange,

    String amenities
) {}
