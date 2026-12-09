package com.studentportal.service;

import com.studentportal.dto.ResourceRequest;
import com.studentportal.dto.ResourceResponse;
import com.studentportal.entity.CareerPath;
import com.studentportal.entity.Course;
import com.studentportal.entity.Resource;
import com.studentportal.entity.ResourceCategory;
import com.studentportal.repository.ResourceCategoryRepository;
import com.studentportal.repository.ResourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final ResourceCategoryRepository categoryRepository;
    private final AcademicCatalogService academicCatalogService;

    @Autowired
    public ResourceService(
            ResourceRepository resourceRepository,
            ResourceCategoryRepository categoryRepository,
            AcademicCatalogService academicCatalogService) {
        this.resourceRepository = resourceRepository;
        this.categoryRepository = categoryRepository;
        this.academicCatalogService = academicCatalogService;
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> getAllResources() {
        return resourceRepository.findAllByOrderByIdAsc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<ResourceResponse> getResourceById(Long id) {
        return resourceRepository.findDetailedById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> getResourcesByCategory(String category) {
        return resourceRepository.findByCategory_NameIgnoreCase(category).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ResourceResponse createResource(ResourceRequest request) {
        Resource resource = new Resource();
        applyRequest(resource, request);
        Resource saved = resourceRepository.save(resource);
        return toResponse(saved);
    }

    @Transactional
    public Optional<ResourceResponse> updateResource(Long id, ResourceRequest request) {
        return resourceRepository.findDetailedById(id).map(existing -> {
            applyRequest(existing, request);
            Resource saved = resourceRepository.save(existing);
            return toResponse(saved);
        });
    }

    @Transactional
    public boolean deleteResource(Long id) {
        if (resourceRepository.existsById(id)) {
            resourceRepository.deleteById(id);
            return true;
        }
        return false;
    }

    private void applyRequest(Resource resource, ResourceRequest request) {
        resource.setTitle(request.getTitle().trim());
        resource.setDescription(request.getDescription().trim());
        resource.setUrl(request.getUrl().trim());

        ResourceCategory category = resolveOrCreateCategory(request.getCategory());
        resource.setCategory(category);

        if (request.getCourse() != null && !request.getCourse().trim().isEmpty()) {
            Course course = academicCatalogService.resolveOrCreateCourse(request.getCourse());
            resource.setCourse(course);
        }
        if (request.getCareerPath() != null && !request.getCareerPath().trim().isEmpty()) {
            CareerPath careerPath = academicCatalogService.resolveCareerPath(request.getCareerPath());
            resource.setCareerPath(careerPath);
        }
        if (request.getResourceType() != null && !request.getResourceType().trim().isEmpty()) {
            resource.setResourceType(request.getResourceType().trim());
        }
        if (request.getDifficultyLevel() != null && !request.getDifficultyLevel().trim().isEmpty()) {
            resource.setDifficultyLevel(request.getDifficultyLevel().trim());
        }
    }

    private ResourceCategory resolveOrCreateCategory(String categoryName) {
        String trimmed = categoryName.trim();
        return categoryRepository.findByNameIgnoreCase(trimmed)
                .orElseGet(() -> {
                    String slug = ResourceCategory.toSlug(trimmed);
                    return categoryRepository.findBySlugIgnoreCase(slug)
                            .orElseGet(() -> categoryRepository.save(new ResourceCategory(trimmed, slug, null)));
                });
    }

    private ResourceResponse toResponse(Resource resource) {
        ResourceCategory category = resource.getCategory();
        Course course = resource.getCourse();
        CareerPath careerPath = resource.getCareerPath();
        return new ResourceResponse(
                resource.getId(),
                resource.getTitle(),
                resource.getDescription(),
                category != null ? category.getName() : null,
                category != null ? category.getId() : null,
                resource.getUrl(),
                course != null ? course.getCode() : null,
                careerPath != null ? careerPath.getTitle() : null,
                resource.getResourceType(),
                resource.getDifficultyLevel(),
                resource.getCreatedAt(),
                resource.getUpdatedAt()
        );
    }
}
