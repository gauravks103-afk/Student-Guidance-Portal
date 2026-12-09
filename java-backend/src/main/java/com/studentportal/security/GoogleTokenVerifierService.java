package com.studentportal.security;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Service
public class GoogleTokenVerifierService {

    private static final Logger log = LoggerFactory.getLogger(GoogleTokenVerifierService.class);
    private static final List<String> VALID_ISSUERS = Arrays.asList(
            "https://accounts.google.com",
            "accounts.google.com"
    );

    @Value("${app.oauth2.google.client-id:}")
    private String clientId;

    /**
     * Verifies a Google ID token and returns authenticated Google user info.
     *
     * @param idTokenString JWT ID token string received from Google Identity Services
     * @return GoogleUserInfo containing email, name, and subject identifier
     * @throws SecurityException if the token is invalid, expired, unverified, or fails claims checks
     */
    public GoogleUserInfo verifyToken(String idTokenString) {
        if (idTokenString == null || idTokenString.trim().isEmpty()) {
            throw new IllegalArgumentException("Google ID token cannot be empty");
        }

        String configuredClientId = requireConfiguredClientId();
        String token = idTokenString.trim();

        try {
            GoogleIdToken idToken = verifyRawIdToken(token, configuredClientId);

            if (idToken == null) {
                log.warn("Google ID token verification failed: null token returned by verifier");
                throw new SecurityException("Invalid or expired Google ID token");
            }

            return validatePayload(idToken.getPayload(), configuredClientId);

        } catch (GeneralSecurityException | IOException e) {
            log.error("Google ID token cryptographic verification error: {}", e.getMessage());
            throw new SecurityException("Failed to verify Google ID token: " + e.getMessage());
        }
    }

    protected GoogleIdToken verifyRawIdToken(String token, String configuredClientId)
            throws GeneralSecurityException, IOException {
        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance()
        )
                .setAudience(Collections.singletonList(configuredClientId))
                .setIssuers(VALID_ISSUERS)
                .build();

        return verifier.verify(token);
    }

    protected GoogleUserInfo validatePayload(GoogleIdToken.Payload payload, String expectedAudience) {
        if (payload == null) {
            throw new SecurityException("Invalid Google ID token payload");
        }

        String issuer = payload.getIssuer();
        if (issuer == null || !VALID_ISSUERS.contains(issuer)) {
            throw new SecurityException("Invalid Google token issuer");
        }

        List<String> audiences = payload.getAudienceAsList();
        if (audiences == null || !audiences.contains(expectedAudience)) {
            throw new SecurityException("Google token audience mismatch");
        }

        Long expirationSeconds = payload.getExpirationTimeSeconds();
        if (expirationSeconds == null || (expirationSeconds * 1000L) <= System.currentTimeMillis()) {
            throw new SecurityException("Google ID token has expired");
        }

        String email = payload.getEmail();
        if (email == null || email.trim().isEmpty()) {
            throw new SecurityException("Google account has no associated email address");
        }

        if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
            throw new SecurityException("Google email address is not verified");
        }

        String subject = payload.getSubject();
        if (subject == null || subject.trim().isEmpty()) {
            throw new SecurityException("Google ID token missing subject identifier");
        }

        String name = (String) payload.get("name");
        String pictureUrl = (String) payload.get("picture");

        return new GoogleUserInfo(subject, email.toLowerCase().trim(), name, pictureUrl);
    }

    private String requireConfiguredClientId() {
        if (clientId == null || clientId.trim().isEmpty() || clientId.contains("your-google-client-id")) {
            throw new IllegalStateException("Google OAuth Client ID is not configured on the server");
        }
        return clientId.trim();
    }

    public static class GoogleUserInfo {
        private final String sub;
        private final String email;
        private final String name;
        private final String pictureUrl;

        public GoogleUserInfo(String sub, String email, String name, String pictureUrl) {
            this.sub = sub;
            this.email = email;
            this.name = (name != null && !name.trim().isEmpty()) ? name.trim() : email.split("@")[0];
            this.pictureUrl = pictureUrl;
        }

        public String getSub() {
            return sub;
        }

        public String getEmail() {
            return email;
        }

        public String getName() {
            return name;
        }

        public String getPictureUrl() {
            return pictureUrl;
        }
    }
}
