package com.example.security_platform.controller;

import com.example.security_platform.dto.CreateIncidentRequest;
import com.example.security_platform.dto.UpdateStatusRequest;
import com.example.security_platform.model.Incident;
import com.example.security_platform.model.Severity;
import com.example.security_platform.service.IncidentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    // POST /api/incidents
    @PostMapping
    public ResponseEntity<Incident> createIncident(@Valid @RequestBody CreateIncidentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(incidentService.createIncident(request));
    }

    // GET /api/incidents  (optional ?severity=HIGH)
    @GetMapping
    public ResponseEntity<List<Incident>> getAllIncidents(@RequestParam(required = false) Severity severity) {
        return ResponseEntity.ok(incidentService.getAllIncidents(severity));
    }

    // GET /api/incidents/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Incident> getIncidentById(@PathVariable String id) {
        return ResponseEntity.ok(incidentService.getIncidentById(id));
    }

    // POST /api/incidents/{id}/investigate
    @PostMapping("/{id}/investigate")
    public ResponseEntity<Incident> investigate(@PathVariable String id) {
        return ResponseEntity.ok(incidentService.investigate(id));
    }

    // PATCH /api/incidents/{id}/status
    @PatchMapping("/{id}/status")
    public ResponseEntity<Incident> updateStatus(@PathVariable String id,
                                                 @Valid @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(incidentService.updateStatus(id, request.status()));
    }
}
