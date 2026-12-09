package com.studentportal.config;

import com.studentportal.entity.Branch;
import com.studentportal.entity.Course;
import com.studentportal.entity.Resource;
import com.studentportal.entity.ResourceCategory;
import com.studentportal.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Configuration
public class DataInitializer {

    @Bean
    @Order(1)
    public CommandLineRunner initDatabase(
            CourseRepository courseRepository,
            BranchRepository branchRepository,
            ResourceCategoryRepository categoryRepository,
            ResourceRepository resourceRepository) {
        return new SeedRunner(courseRepository, branchRepository, categoryRepository, resourceRepository);
    }

    static class SeedRunner implements CommandLineRunner {
        private final CourseRepository courseRepository;
        private final BranchRepository branchRepository;
        private final ResourceCategoryRepository categoryRepository;
        private final ResourceRepository resourceRepository;

        SeedRunner(
                CourseRepository courseRepository,
                BranchRepository branchRepository,
                ResourceCategoryRepository categoryRepository,
                ResourceRepository resourceRepository) {
            this.courseRepository = courseRepository;
            this.branchRepository = branchRepository;
            this.categoryRepository = categoryRepository;
            this.resourceRepository = resourceRepository;
        }

        @Override
        @Transactional
        public void run(String... args) {
            if (courseRepository.count() == 0) {
                courseRepository.saveAll(Arrays.asList(
                        new Course("B.Tech", "Bachelor of Technology", "Undergraduate", 4, 8, "Four-year undergraduate engineering degree focused on technical specialization and applied computing."),
                        new Course("B.E.", "Bachelor of Engineering", "Undergraduate", 4, 8, "Four-year undergraduate engineering program covering foundational theory and practical engineering."),
                        new Course("BCA", "Bachelor of Computer Applications", "Undergraduate", 3, 6, "Three-year undergraduate degree centered on software development and IT applications."),
                        new Course("B.Sc", "Bachelor of Science", "Undergraduate", 3, 6, "Three-year undergraduate science program with specializations in computing and data."),
                        new Course("M.Tech", "Master of Technology", "Postgraduate", 2, 4, "Two-year postgraduate engineering specialization focusing on research and systems."),
                        new Course("MCA", "Master of Computer Applications", "Postgraduate", 2, 4, "Two-year postgraduate degree emphasizing enterprise software architecture.")
                ));
            }

            if (branchRepository.count() == 0) {
                branchRepository.saveAll(Arrays.asList(
                        new Branch("CSE", "Computer Science", "Core computer science, algorithms, and software engineering."),
                        new Branch("IT", "Information Technology", "Enterprise software systems, web architecture, and cybersecurity."),
                        new Branch("AIML", "Artificial Intelligence & Machine Learning", "Neural networks, deep learning, NLP, and computer vision."),
                        new Branch("DS", "Data Science", "Statistics, data engineering, and predictive analytics."),
                        new Branch("ECE", "Electronics & Communication", "Embedded systems, VLSI, and IoT systems."),
                        new Branch("CA", "Computer Applications", "Full-stack development and enterprise databases.")
                ));
            }

            if (categoryRepository.count() == 0) {
                List<ResourceCategory> categories = Arrays.asList(
                        new ResourceCategory("Programming", "programming", "Core programming languages and OOP principles."),
                        new ResourceCategory("Web Development", "web-development", "Frontend, full-stack frameworks, and REST APIs."),
                        new ResourceCategory("Data Structures", "data-structures", "Algorithms, DSA, and interview problem solving."),
                        new ResourceCategory("Database", "database", "Relational database design, SQL, and MySQL 8.4."),
                        new ResourceCategory("AI / Machine Learning", "ai-machine-learning", "Machine learning foundations and neural networks."),
                        new ResourceCategory("Cloud Computing", "cloud-computing", "Cloud platforms, containers, and infrastructure."),
                        new ResourceCategory("Cyber Security", "cyber-security", "Application security, OWASP, and defense labs."),
                        new ResourceCategory("Soft Skills", "soft-skills", "Technical communication and interview preparation.")
                );
                categoryRepository.saveAll(categories);
            }

            if (resourceRepository.count() == 0) {
                Map<String, ResourceCategory> cats = categoryRepository.findAll().stream()
                        .collect(Collectors.toMap(ResourceCategory::getName, Function.identity(), (a, b) -> a));

                List<Resource> defaultResources = Arrays.asList(
                        new Resource("Java Programming Masterclass", "Comprehensive guide to modern Java, object-oriented concepts, and Spring frameworks.", cats.get("Programming"), "https://dev.java/learn/"),
                        new Resource("Python for Beginners & Data Science", "Official Python tutorial covering syntax, data structures, and standard libraries.", cats.get("Programming"), "https://docs.python.org/3/tutorial/"),
                        new Resource("C++ Reference & Standard Library", "Clear documentation and guides for modern C++20 and standard template library (STL).", cats.get("Programming"), "https://en.cppreference.com/w/"),
                        new Resource("MDN Web Docs - HTML, CSS & JavaScript", "Industry-standard documentation and learning pathways for core web standards.", cats.get("Web Development"), "https://developer.mozilla.org/en-US/"),
                        new Resource("React Official Documentation", "Interactive tutorial on components, state management, and modern React hooks.", cats.get("Web Development"), "https://react.dev/"),
                        new Resource("Full Stack Open - University of Helsinki", "Deep dive into modern web application development with React, Node, and REST.", cats.get("Web Development"), "https://fullstackopen.com/en/"),
                        new Resource("GeeksforGeeks Data Structures & Algorithms", "Well-explained tutorials, code implementations, and visual guides for classic DSA.", cats.get("Data Structures"), "https://www.geeksforgeeks.org/data-structures/"),
                        new Resource("LeetCode Practice & Placement Patterns", "Coding practice portal for interview preparation and algorithm problem-solving.", cats.get("Data Structures"), "https://leetcode.com/problemset/"),
                        new Resource("MySQL 8.4 Reference Manual & Tutorials", "Official MySQL manual for relational schema design, indexes, and SQL queries.", cats.get("Database"), "https://dev.mysql.com/doc/refman/8.4/en/"),
                        new Resource("SQLBolt - Interactive SQL Lessons", "Simple, interactive browser exercises for mastering SQL queries from scratch.", cats.get("Database"), "https://sqlbolt.com/"),
                        new Resource("Google Machine Learning Crash Course", "Fast-paced, practical introduction to machine learning concepts and TensorFlow.", cats.get("AI / Machine Learning"), "https://developers.google.com/machine-learning/crash-course"),
                        new Resource("Scikit-Learn Machine Learning in Python", "Simple and efficient tools for predictive data analysis and statistical modeling.", cats.get("AI / Machine Learning"), "https://scikit-learn.org/stable/"),
                        new Resource("AWS Cloud Practitioner Essentials", "Free fundamentals course covering cloud concepts, security, architecture, and compute.", cats.get("Cloud Computing"), "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/"),
                        new Resource("Docker Official Getting Started Guide", "Step-by-step tutorial on containerizing applications, images, and docker-compose.", cats.get("Cloud Computing"), "https://docs.docker.com/get-started/"),
                        new Resource("OWASP Top Ten Security Project", "Standard awareness document representing broad consensus on critical application security risks.", cats.get("Cyber Security"), "https://owasp.org/www-project-top-ten/"),
                        new Resource("OverTheWire Wargames - Linux & Security", "Hands-on wargames for learning Linux command line, networking, and security concepts.", cats.get("Cyber Security"), "https://overthewire.org/wargames/"),
                        new Resource("Technical Interview & Resume Guide", "Actionable guidance on resume formatting, behavioral questions, and project showcases.", cats.get("Soft Skills"), "https://www.techinterviewhandbook.org/"),
                        new Resource("Effective Communication for Engineers", "Practices for clear technical documentation, cross-functional collaboration, and presenting.", cats.get("Soft Skills"), "https://google.github.io/styleguide/")
                );
                resourceRepository.saveAll(defaultResources);
            }
        }
    }
}
