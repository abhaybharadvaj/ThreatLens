package com.example.security_platform.client;

import com.example.security_platform.dto.AiInvestigationRequest;
import com.example.security_platform.dto.AiInvestigationResponse;
import com.example.security_platform.model.Incident;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

/** Thin REST client for the Python FastAPI investigation service. */
@Component
public class AiServiceClient {

    private final RestClient restClient;

    public AiServiceClient(@Value("${ai.service.url}") String baseUrl) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
    }

    public AiInvestigationResponse investigate(Incident incident) {
        try {
            AiInvestigationResponse response = restClient.post()
                    .uri("/investigate")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(AiInvestigationRequest.from(incident))
                    .retrieve()
                    .body(AiInvestigationResponse.class);
            if (response == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI service returned an empty response");
            }
            return response;
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "AI service unavailable: " + e.getMessage());
        }
    }
}
