package com.example.security_platform;

import com.example.security_platform.client.AiServiceClient;
import com.example.security_platform.dto.AiInvestigationResponse;
import com.example.security_platform.model.Incident;
import com.example.security_platform.model.IncidentStatus;
import com.example.security_platform.repository.IncidentRepository;
import com.example.security_platform.service.IncidentService;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;

class IncidentServiceTest {

    @Test
    void investigateStoresAiResultAndMarksIncidentInvestigated() {
        IncidentRepository repo = Mockito.mock(IncidentRepository.class);
        AiServiceClient ai = Mockito.mock(AiServiceClient.class);
        IncidentService service = new IncidentService(repo, ai);

        Incident incident = new Incident();
        incident.setStatus(IncidentStatus.OPEN);
        Mockito.when(repo.findById("1")).thenReturn(Optional.of(incident));
        Mockito.when(repo.save(any(Incident.class))).thenAnswer(inv -> inv.getArgument(0));
        Mockito.when(ai.investigate(incident)).thenReturn(
                new AiInvestigationResponse("summary", 80, List.of("i1"), List.of("a1"), "rules"));

        Incident result = service.investigate("1");

        assertEquals(IncidentStatus.INVESTIGATED, result.getStatus());
        assertEquals(80, result.getInvestigation().riskScore());
    }
}
