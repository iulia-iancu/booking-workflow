package com.techquarter.workflow.dto;

import com.techquarter.workflow.model.ResourceType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class BookingSearchRequest {

    @NotNull(message = "Resource type is required")
    private ResourceType resourceType;

    private String destination;

    private LocalDateTime departureDate;

    private LocalDateTime returnDate;

    private Integer travelerCount;

    private String priceRange;

    private String amenities;

    // Constructors
    public BookingSearchRequest() {}

    // Getters and Setters
    public ResourceType getResourceType() { return resourceType; }
    public void setResourceType(ResourceType resourceType) { this.resourceType = resourceType; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public LocalDateTime getDepartureDate() { return departureDate; }
    public void setDepartureDate(LocalDateTime departureDate) { this.departureDate = departureDate; }

    public LocalDateTime getReturnDate() { return returnDate; }
    public void setReturnDate(LocalDateTime returnDate) { this.returnDate = returnDate; }

    public Integer getTravelerCount() { return travelerCount; }
    public void setTravelerCount(Integer travelerCount) { this.travelerCount = travelerCount; }

    public String getPriceRange() { return priceRange; }
    public void setPriceRange(String priceRange) { this.priceRange = priceRange; }

    public String getAmenities() { return amenities; }
    public void setAmenities(String amenities) { this.amenities = amenities; }
}
