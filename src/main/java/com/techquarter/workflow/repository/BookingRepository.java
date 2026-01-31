package com.techquarter.workflow.repository;

import com.techquarter.workflow.model.Booking;
import com.techquarter.workflow.model.BookingStatus;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.model.ResourceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByEmployee(Employee employee);

    List<Booking> findByEmployeeAndStatus(Employee employee, BookingStatus status);

    List<Booking> findByResourceType(ResourceType resourceType);

    Optional<Booking> findByConfirmationCode(String confirmationCode);

    @Query("SELECT b FROM Booking b WHERE b.resourceType = :resourceType " +
           "AND (:destination IS NULL OR b.destination LIKE %:destination%) " +
           "AND (:departureDate IS NULL OR b.departureDate >= :departureDate) " +
           "AND (:returnDate IS NULL OR b.returnDate <= :returnDate)")
    List<Booking> searchBookings(@Param("resourceType") ResourceType resourceType,
                                @Param("destination") String destination,
                                @Param("departureDate") LocalDateTime departureDate,
                                @Param("returnDate") LocalDateTime returnDate);

    @Query("SELECT b FROM Booking b WHERE b.employee.employeeId = :employeeId " +
           "AND b.departureDate BETWEEN :startDate AND :endDate " +
           "ORDER BY b.departureDate ASC")
    List<Booking> findUpcomingBookingsByEmployee(@Param("employeeId") String employeeId,
                                                @Param("startDate") LocalDateTime startDate,
                                                @Param("endDate") LocalDateTime endDate);
}
