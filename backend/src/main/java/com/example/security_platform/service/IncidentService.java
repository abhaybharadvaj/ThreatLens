package com.example.security_platform.service;

import com.example.security_platform.client.AiServiceClient;
import com.example.security_platform.dto.AiInvestigationResponse;
import com.example.security_platform.dto.CreateIncidentRequest;
import com.example.security_platform.model.Incident;
import com.example.security_platform.model.IncidentStatus;
import com.example.security_platform.model.Investigation;
import com.example.security_platform.model.Severity;
import com.example.security_platform.repository.IncidentRepository;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class IncidentService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt");

    private final IncidentRepository incidentRepository;
    private final AiServiceClient aiServiceClient;

    public IncidentService(IncidentRepository incidentRepository, AiServiceClient aiServiceClient) {
        this.incidentRepository = incidentRepository;
        this.aiServiceClient = aiServiceClient;
    }

    public Incident createIncident(CreateIncidentRequest request) {
        Incident incident = new Incident();
        incident.setTitle(request.title());
        incident.setDescription(request.description());
        incident.setUsername(request.username());
        incident.setSourceIp(request.sourceIp());
        incident.setEventType(request.eventType().trim().toUpperCase());
        incident.setSeverity(request.severity());
        incident.setFailedAttempts(request.failedAttempts());
        incident.setTimeWindowMinutes(request.timeWindowMinutes());
        incident.setDetails(request.details());
        incident.setStatus(IncidentStatus.OPEN);
        incident.setCreatedAt(LocalDateTime.now());
        return incidentRepository.save(incident);
    }

    public List<Incident> getAllIncidents(Severity severity) {
        if (severity != null) {
            return incidentRepository.findBySeverity(severity, NEWEST_FIRST);
        }
        return incidentRepository.findAll(NEWEST_FIRST);
    }

    public Incident getIncidentById(String id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));
    }

    public Incident investigate(String id) {
        Incident incident = getIncidentById(id);
        AiInvestigationResponse ai = aiServiceClient.investigate(incident);

        incident.setInvestigation(new Investigation(
                ai.summary(),
                ai.riskScore(),
                ai.indicators(),
                ai.recommendedActions(),
                ai.source(),
                LocalDateTime.now()));
        if (incident.getStatus() == IncidentStatus.OPEN) {
            incident.setStatus(IncidentStatus.INVESTIGATED);
        }
        return incidentRepository.save(incident);
    }

    public Incident updateStatus(String id, IncidentStatus status) {
        Incident incident = getIncidentById(id);
        incident.setStatus(status);
        return incidentRepository.save(incident);
    }
}
