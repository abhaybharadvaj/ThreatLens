package com.example.security_platform.repository;

import com.example.security_platform.model.Incident;
import com.example.security_platform.model.Severity;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface IncidentRepository extends MongoRepository<Incident, String> {

    List<Incident> findBySeverity(Severity severity, Sort sort);
}
