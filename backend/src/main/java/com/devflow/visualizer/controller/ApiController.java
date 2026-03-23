package com.devflow.visualizer.controller;

import com.devflow.visualizer.dto.AuthRequest;
import com.devflow.visualizer.dto.AuthResponse;
import com.devflow.visualizer.model.HealthReport;
import com.devflow.visualizer.repository.HealthReportRepository;
import com.devflow.visualizer.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // For local development
public class ApiController {

    private final AuthService authService;
    private final GitHubService gitHubService;
    private final GeminiService geminiService;
    private final AnalysisService analysisService;
    private final HealthReportRepository healthReportRepository;

    // --- AUTH ENDPOINTS ---
    @PostMapping("/auth/register")
    public ResponseEntity<AuthResponse> register(@RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // --- DEVFLOW ENDPOINTS ---
    @PostMapping("/devflow/analyze-repo")
    public ResponseEntity<Map<String, Object>> analyzeRepo(@RequestBody Map<String, String> request) {
        String repoUrl = request.get("repoUrl");
        return ResponseEntity.ok(gitHubService.fetchRepoData(repoUrl));
    }

    @PostMapping("/devflow/architecture-analysis")
    public ResponseEntity<Map<String, Object>> architectureAnalysis(@RequestBody Map<String, Object> request) {
        String repoUrl = (String) request.get("repoUrl");
        Map<String, Object> repoData = gitHubService.fetchRepoData(repoUrl);
        List<Map<String, Object>> tree = (List<Map<String, Object>>) repoData.get("tree");
        
        String analysis = geminiService.analyzeArchitecture(repoUrl, tree);
        return ResponseEntity.ok(Map.of(
            "owner", repoData.get("owner"),
            "repo", repoData.get("repo"),
            "analysis", analysis
        ));
    }

    @PostMapping("/devflow/ask-codebase")
    public ResponseEntity<Map<String, Object>> askCodebase(@RequestBody Map<String, Object> request) {
        String query = (String) request.get("query");
        Object analysis = request.get("analysis");
        
        String answer = geminiService.askCodebase(query, analysis.toString());
        return ResponseEntity.ok(Map.of("query", query, "answer", answer));
    }

    @PostMapping("/devflow/explain-file")
    public ResponseEntity<Map<String, Object>> explainFile(@RequestBody Map<String, String> request) {
        String filePath = request.get("filePath");
        String content = request.get("content");
        
        String explanation = geminiService.explainFile(filePath, content);
        return ResponseEntity.ok(Map.of("filePath", filePath, "explanation", explanation));
    }

    @GetMapping("/devflow/file-content")
    public ResponseEntity<Map<String, String>> getFileContent(@RequestParam String repoUrl, @RequestParam String filePath) {
        String content = gitHubService.getFileContent(repoUrl, filePath);
        return ResponseEntity.ok(Map.of("content", content));
    }

    // --- PUBLIC/HEALTH ENDPOINTS ---
    @PostMapping("/public/analyze")
    public ResponseEntity<Map<String, Object>> analyze(@RequestBody Map<String, String> request) {
        String repoUrl = request.get("repoUrl");
        HealthReport report = analysisService.startAnalysis(repoUrl);
        return ResponseEntity.ok(Map.of(
                "message", "Analysis started",
                "status", report.getStatus(),
                "repoUrl", repoUrl
        ));
    }

    @GetMapping("/public/result")
    public ResponseEntity<Map<String, Object>> getResult(@RequestParam String repoUrl) {
        return healthReportRepository.findByRepoUrl(repoUrl)
                .map(report -> {
                    Map<String, Object> response = new java.util.HashMap<>();
                    response.put("status", report.getStatus().toString());
                    response.put("repoUrl", report.getRepoUrl());
                    response.put("summary", report.getSummary() != null ? report.getSummary() : "Processing...");
                    response.put("score", report.getHealthScore() != null ? report.getHealthScore() : 0);
                    response.put("analysisId", report.getId());
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/public/report/{id}")
    public ResponseEntity<HealthReport> getFullReport(@PathVariable Long id) {
        return healthReportRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // --- REPO ENDPOINTS ---
    @GetMapping("/repo/my-reports")
    public ResponseEntity<Map<String, Object>> getMyReports() {
        List<HealthReport> reports = healthReportRepository.findAll();
        return ResponseEntity.ok(Map.of(
                "count", reports.size(),
                "reports", reports
        ));
    }
}
