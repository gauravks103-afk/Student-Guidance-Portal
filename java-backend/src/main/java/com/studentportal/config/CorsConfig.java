package com.studentportal.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    public static final String DEFAULT_ALLOWED_ORIGINS =
            "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173";

    @Value("${app.cors.allowed-origins:" + DEFAULT_ALLOWED_ORIGINS + "}")
    private String allowedOriginsRaw;

    /**
     * Parse comma-separated CORS origins and disallow wildcard "*" when credentials are enabled.
     */
    public static List<String> parseAllowedOrigins(String rawOrigins) {
        String source = (rawOrigins != null && !rawOrigins.trim().isEmpty())
                ? rawOrigins
                : DEFAULT_ALLOWED_ORIGINS;

        List<String> origins = Arrays.stream(source.split(","))
                .map(String::trim)
                .map(origin -> origin.replaceAll("/+$", ""))
                .filter(origin -> !origin.isEmpty() && !"*".equals(origin))
                .distinct()
                .collect(Collectors.toList());

        if (origins.isEmpty()) {
            return Arrays.asList(DEFAULT_ALLOWED_ORIGINS.split(","));
        }
        return origins;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> origins = parseAllowedOrigins(allowedOriginsRaw);
        registry.addMapping("/api/**")
                .allowedOrigins(origins.toArray(new String[0]))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
                .allowedHeaders("*")
                .exposedHeaders("Authorization", "Content-Type")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
