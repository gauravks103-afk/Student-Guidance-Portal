package com.studentportal.dto;

import java.util.List;
import java.util.Map;

public class AdminDashboardStats {
    private long totalStudents;
    private long totalAdmins;
    private long totalUsers;
    private Map<String, Long> studentsByCourse;
    private Map<String, Long> studentsByBranch;
    private List<StudentResponse> recentStudents;

    public AdminDashboardStats() {
    }

    public AdminDashboardStats(long totalStudents, long totalAdmins, long totalUsers,
                               Map<String, Long> studentsByCourse,
                               Map<String, Long> studentsByBranch,
                               List<StudentResponse> recentStudents) {
        this.totalStudents = totalStudents;
        this.totalAdmins = totalAdmins;
        this.totalUsers = totalUsers;
        this.studentsByCourse = studentsByCourse;
        this.studentsByBranch = studentsByBranch;
        this.recentStudents = recentStudents;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalAdmins() {
        return totalAdmins;
    }

    public void setTotalAdmins(long totalAdmins) {
        this.totalAdmins = totalAdmins;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public Map<String, Long> getStudentsByCourse() {
        return studentsByCourse;
    }

    public void setStudentsByCourse(Map<String, Long> studentsByCourse) {
        this.studentsByCourse = studentsByCourse;
    }

    public Map<String, Long> getStudentsByBranch() {
        return studentsByBranch;
    }

    public void setStudentsByBranch(Map<String, Long> studentsByBranch) {
        this.studentsByBranch = studentsByBranch;
    }

    public List<StudentResponse> getRecentStudents() {
        return recentStudents;
    }

    public void setRecentStudents(List<StudentResponse> recentStudents) {
        this.recentStudents = recentStudents;
    }
}
