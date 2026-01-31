package com.techquarter.workflow.dto;

public record ApiResponse<T>(
        boolean success,
        String message,
        T data,
        Integer count
) {}
