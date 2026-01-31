package com.techquarter.workflow.service;

import com.techquarter.workflow.dto.EmployeeRegistrationRequest;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.repository.EmployeeRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class EmployeeServiceIntegrationTest {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Test
    @DisplayName("Registering an employee generates a UUID PK and persists it")
    void registerEmployee_generatesIdAndPersists() {
        EmployeeRegistrationRequest req = new EmployeeRegistrationRequest(
                "John",
                "Doe",
                "john.doe@example.com",
                "123456789",
                "Engineering",
                "Developer"
        );

        Employee saved = employeeService.registerEmployee(req);

        assertNotNull(saved);
        assertNotNull(saved.getEmployeeId());
        assertFalse(saved.getEmployeeId().isBlank());

        Optional<Employee> reloaded = employeeRepository.findById(saved.getEmployeeId());
        assertTrue(reloaded.isPresent());
        assertEquals("john.doe@example.com", reloaded.get().getEmail());
    }

    @Test
    @DisplayName("Duplicate email is rejected")
    void registerEmployee_duplicateEmailRejected() {
        EmployeeRegistrationRequest first = new EmployeeRegistrationRequest(
                "Jane",
                "Roe",
                "dup@example.com",
                "222333444",
                "Sales",
                "AE"
        );
        employeeService.registerEmployee(first);

        EmployeeRegistrationRequest dup = new EmployeeRegistrationRequest(
                "Jake",
                "Roe",
                "dup@example.com",
                "555666777",
                "Sales",
                "AE"
        );

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> employeeService.registerEmployee(dup));
        assertTrue(ex.getMessage().toLowerCase().contains("already exists"));
    }
}
