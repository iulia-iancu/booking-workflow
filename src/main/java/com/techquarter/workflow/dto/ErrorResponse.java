package com.techquarter.workflow.dto;

import java.util.List;

public record ErrorResponse(
    boolean success,
    String message,
    int status,
    String path,
    long timestamp,
    List<String> errors
) {}
