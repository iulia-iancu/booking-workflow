package com.techquarter.workflow.service;

import com.techquarter.workflow.dto.EmployeeRegistrationRequest;
import com.techquarter.workflow.model.Employee;
import com.techquarter.workflow.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    public Employee registerEmployee(EmployeeRegistrationRequest request) {
        // Check if employee already exists by email
        if (employeeRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Employee with email " + request.email() + " already exists");
        }

        Employee employee = new Employee();
        // employeeId is generated automatically
        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setEmail(request.email());
        employee.setPhoneNumber(request.phoneNumber());
        employee.setDepartment(request.department());
        employee.setPosition(request.position());
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());

        return employeeRepository.save(employee);
    }

    public Optional<Employee> findByEmployeeId(String employeeId) {
        return employeeRepository.findById(employeeId);
    }

    public Optional<Employee> findByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    public Employee updateEmployee(String employeeId, EmployeeRegistrationRequest request) {
        Employee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found with ID: " + employeeId));

        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setEmail(request.email());
        employee.setPhoneNumber(request.phoneNumber());
        employee.setDepartment(request.department());
        employee.setPosition(request.position());
        employee.setUpdatedAt(LocalDateTime.now());

        return employeeRepository.save(employee);
    }

        public Page<Employee> getEmployees(String search, int page, int limit) {
            Pageable pageable = PageRequest.of(page, limit, Sort.by("createdAt").descending());
            if (search == null || search.isBlank()) {
                return employeeRepository.findAll(pageable);
            }
            return employeeRepository
                .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrEmployeeIdContainingIgnoreCase(
                    search, search, search, search, pageable
                );
        }

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }
}
