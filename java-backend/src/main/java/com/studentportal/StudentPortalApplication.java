package com.studentportal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EntityScan("com.studentportal.entity")
@EnableJpaRepositories("com.studentportal.repository")
public class StudentPortalApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentPortalApplication.class, args);
        System.out.println("=================================================");
        System.out.println("Student Portal Spring Boot Backend is running!");
        System.out.println("Port: 8080");
        System.out.println("Database: MySQL (student_guidance)");
        System.out.println("=================================================");
    }
}
