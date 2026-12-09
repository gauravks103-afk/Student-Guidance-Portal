package com.studentportal.dto;

public class AuthResponse {
    private boolean success;
    private String message;
    private String token;
    private String tokenType = "Bearer";
    private StudentResponse student;

    public AuthResponse() {
    }

    public AuthResponse(boolean success, String message, StudentResponse student) {
        this.success = success;
        this.message = message;
        this.student = student;
    }

    public AuthResponse(boolean success, String message, StudentResponse student, String token) {
        this.success = success;
        this.message = message;
        this.student = student;
        this.token = token;
        this.tokenType = "Bearer";
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public StudentResponse getStudent() {
        return student;
    }

    public void setStudent(StudentResponse student) {
        this.student = student;
    }
}
