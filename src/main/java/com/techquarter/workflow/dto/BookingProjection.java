package com.techquarter.workflow.dto;

import com.techquarter.workflow.model.BookingStatus;
import com.techquarter.workflow.model.ResourceType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Full projection for detailed views
public record BookingProjection(
    Long id,
    String employeeId,
    String employeeName,
    ResourceType resourceType,
    String destination,
    LocalDateTime departureDate,
    LocalDateTime returnDate,
    Integer travelerCount,
    String costCenterRef,
    String tripPurpose,
    BookingStatus status,
    BigDecimal estimatedCost,
    String confirmationCode,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    String hotelName,
    String roomType,
    LocalDateTime appointmentDateTime
) {}
