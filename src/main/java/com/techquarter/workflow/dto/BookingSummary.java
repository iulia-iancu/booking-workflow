package com.techquarter.workflow.dto;

import com.techquarter.workflow.model.BookingStatus;
import com.techquarter.workflow.model.ResourceType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Lightweight projection for list views
public record BookingSummary(
    Long id,
    String employeeId,
    String employeeName,
    ResourceType resourceType,
    String destination,
    LocalDateTime departureDate,
    LocalDateTime returnDate,
    BookingStatus status,
    BigDecimal estimatedCost,
    String confirmationCode
) {}
