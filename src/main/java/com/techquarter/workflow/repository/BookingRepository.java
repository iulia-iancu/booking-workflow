package com.techquarter.workflow.repository;

import com.techquarter.workflow.dto.BookingProjection;
import com.techquarter.workflow.dto.BookingSummary;
import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.ResourceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // READ OPERATIONS - Use projections for performance

    // Fast summary projection for employee bookings list
    @Query("SELECT new com.techquarter.workflow.dto.BookingSummary(" +
           "b.id, b.employeeId, b.employeeName, b.resourceType, b.destination, " +
           "b.departureDate, b.returnDate, b.status, b.estimatedCost, b.confirmationCode) " +
           "FROM Booking b WHERE b.employeeId = :employeeId ORDER BY b.departureDate DESC")
    List<BookingSummary> findBookingSummariesByEmployeeId(@Param("employeeId") String employeeId);

    // Upcoming bookings projection - highly optimized
    @Query("SELECT new com.techquarter.workflow.dto.BookingSummary(" +
           "b.id, b.employeeId, b.employeeName, b.resourceType, b.destination, " +
           "b.departureDate, b.returnDate, b.status, b.estimatedCost, b.confirmationCode) " +
           "FROM Booking b WHERE b.employeeId = :employeeId " +
           "AND b.departureDate BETWEEN :startDate AND :endDate " +
           "ORDER BY b.departureDate ASC")
    List<BookingSummary> findUpcomingBookingsByEmployee(@Param("employeeId") String employeeId,
                                                       @Param("startDate") LocalDateTime startDate,
                                                       @Param("endDate") LocalDateTime endDate);

    // Search bookings projection - fast search results
    @Query("SELECT new com.techquarter.workflow.dto.BookingProjection(" +
           "b.id, b.employeeId, b.employeeName, b.resourceType, b.destination, " +
           "b.departureDate, b.returnDate, b.travelerCount, b.costCenterRef, b.tripPurpose, " +
           "b.status, b.estimatedCost, b.confirmationCode, b.createdAt, b.updatedAt, " +
           "b.hotelName, b.roomType, b.appointmentDateTime) " +
           "FROM Booking b WHERE b.resourceType = :resourceType " +
           "AND (:destination IS NULL OR LOWER(b.destination) LIKE LOWER(CONCAT('%', :destination, '%'))) " +
           "AND (:departureDate IS NULL OR b.departureDate >= :departureDate) " +
           "AND (:returnDate IS NULL OR b.returnDate <= :returnDate)")
    List<BookingProjection> searchBookings(@Param("resourceType") ResourceType resourceType,
                                          @Param("destination") String destination,
                                          @Param("departureDate") LocalDateTime departureDate,
                                          @Param("returnDate") LocalDateTime returnDate);

    @Query(
        value = "SELECT new com.techquarter.workflow.dto.BookingSummary(" +
                "b.id, b.employeeId, b.employeeName, b.resourceType, b.destination, " +
                "b.departureDate, b.returnDate, b.status, b.estimatedCost, b.confirmationCode) " +
                "FROM Booking b " +
                "WHERE (:pattern IS NULL OR " +
                "b.destination LIKE :pattern OR " +
                "b.employeeName LIKE :pattern " +
                ") " +
                "ORDER BY b.departureDate DESC",
        countQuery = "SELECT COUNT(b) FROM Booking b " +
                     "WHERE (:pattern IS NULL OR " +
                     "b.destination LIKE :pattern OR " +
                     "b.employeeName LIKE :pattern " +
                     ")"
    )
    Page<BookingSummary> findAllSummaries(@Param("pattern") String pattern, Pageable pageable);

}
