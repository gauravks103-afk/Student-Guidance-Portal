package com.studentportal.service;

import com.studentportal.dto.AdminDashboardStats;
import com.studentportal.dto.StudentResponse;
import com.studentportal.dto.StudentUpdateRequest;
import com.studentportal.entity.Student;
import com.studentportal.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final StudentMapper studentMapper;

    @Autowired
    public AdminService(
            StudentRepository studentRepository,
            StudentService studentService,
            StudentMapper studentMapper) {
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.studentMapper = studentMapper;
    }

    /**
     * Retrieve aggregated portal statistics for Admin Dashboard using SQL GROUP BY queries
     */
    @Transactional(readOnly = true)
    public AdminDashboardStats getDashboardStats() {
        long totalStudents = studentRepository.countByRole("ROLE_STUDENT");
        long totalAdmins = studentRepository.countByRole("ROLE_ADMIN");
        long totalUsers = studentRepository.count();

        Map<String, Long> studentsByCourse = toOrderedCountMap(studentRepository.countStudentsByCourse());
        Map<String, Long> studentsByBranch = toOrderedCountMap(studentRepository.countStudentsByBranch());

        List<Student> recentEntities = studentRepository.findTop10ByRoleNotOrderByIdDesc("ROLE_ADMIN");
        List<StudentResponse> recentStudents = studentMapper.toResponseList(recentEntities);

        return new AdminDashboardStats(
                totalStudents,
                totalAdmins,
                totalUsers,
                studentsByCourse,
                studentsByBranch,
                recentStudents
        );
    }

    /**
     * Retrieve filtered student list with search and criteria filters
     */
    @Transactional(readOnly = true)
    public List<StudentResponse> getStudents(String search, String course, String branch) {
        List<Student> regularStudents = studentRepository.findAllByOrderByIdAsc()
                .stream()
                .filter(s -> !"ROLE_ADMIN".equalsIgnoreCase(s.getRole()))
                .filter(s -> matchesSearch(s, search))
                .filter(s -> matchesCourse(s, course))
                .filter(s -> matchesBranch(s, branch))
                .collect(Collectors.toList());

        return studentMapper.toResponseList(regularStudents);
    }

    @Transactional(readOnly = true)
    public Optional<StudentResponse> getStudentById(Long id) {
        return studentService.getStudentById(id);
    }

    @Transactional
    public Optional<StudentResponse> updateStudent(Long id, StudentUpdateRequest studentDetails) {
        return studentService.updateStudentProfile(id, studentDetails, true);
    }

    @Transactional
    public boolean deleteStudent(Long id) {
        return studentService.deleteStudent(id);
    }

    private Map<String, Long> toOrderedCountMap(List<Object[]> rows) {
        Map<String, Long> result = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String label = row[0] != null ? row[0].toString() : "Unspecified";
            Long count = row[1] != null ? ((Number) row[1]).longValue() : 0L;
            result.put(label, count);
        }
        return result;
    }

    private boolean matchesSearch(Student s, String search) {
        if (search == null || search.trim().isEmpty()) return true;
        String term = search.trim().toLowerCase();
        boolean nameMatch = s.getName() != null && s.getName().toLowerCase().contains(term);
        boolean emailMatch = s.getEmail() != null && s.getEmail().toLowerCase().contains(term);
        boolean usnMatch = s.getUsn() != null && s.getUsn().toLowerCase().contains(term);
        return nameMatch || emailMatch || usnMatch;
    }

    private boolean matchesCourse(Student s, String course) {
        if (course == null || course.trim().isEmpty() || "All".equalsIgnoreCase(course)) return true;
        if (s.getCourse() == null) return false;
        String target = course.trim();
        return target.equalsIgnoreCase(s.getCourse().getCode()) || target.equalsIgnoreCase(s.getCourse().getName());
    }

    private boolean matchesBranch(Student s, String branch) {
        if (branch == null || branch.trim().isEmpty() || "All".equalsIgnoreCase(branch)) return true;
        if (s.getBranch() == null) return false;
        String target = branch.trim();
        return target.equalsIgnoreCase(s.getBranch().getName()) ||
                (s.getBranch().getCode() != null && target.equalsIgnoreCase(s.getBranch().getCode()));
    }
}
