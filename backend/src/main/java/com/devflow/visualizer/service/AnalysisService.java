package com.devflow.visualizer.service;

import com.devflow.visualizer.model.HealthReport;
import com.devflow.visualizer.repository.HealthReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final HealthReportRepository healthReportRepository;
    private final GitHubService gitHubService;
    private final GeminiService geminiService;

    public HealthReport startAnalysis(String repoUrl) {
        HealthReport report = HealthReport.builder()
                .repoUrl(repoUrl)
                .status(HealthReport.AnalysisStatus.PROCESSING)
                .createdAt(LocalDateTime.now())
                .build();
        
        healthReportRepository.save(report);
        performBackgroundAnalysis(report);
        return report;
    }

    @Async
    protected void performBackgroundAnalysis(HealthReport report) {
        try {
            Map<String, Object> repoData = gitHubService.fetchRepoData(report.getRepoUrl());
            List<Map<String, Object>> tree = (List<Map<String, Object>>) repoData.get("tree");
            
            String prompt = "Evaluate the quality of this codebase based on its file tree and commit history. " +
                    "Calculate a 'health score' from 0-100. Provide a detailed breakdown of cyclomatic complexity, " +
                    "security smells, and commit quality. Return a JSON summary with: " +
                    "{ \"score\": 85, \"summary\": \"...\", \"details\": \"...\" }\n\n" +
                    "File Tree: " + tree.toString();
            
            String aiResult = geminiService.askCodebase(prompt, "No context analysis yet, just raw data.");
            
            // Simplified parsing for now
            report.setSummary(aiResult);
            report.setDetailedReport(aiResult);
            report.setHealthScore(80); // Placeholder score
            report.setStatus(HealthReport.AnalysisStatus.COMPLETE);
            report.setCompletedAt(LocalDateTime.now());
            
        } catch (Exception e) {
            report.setStatus(HealthReport.AnalysisStatus.FAILED);
            report.setSummary("Error during analysis: " + e.getMessage());
        } finally {
            healthReportRepository.save(report);
        }
    }
}
