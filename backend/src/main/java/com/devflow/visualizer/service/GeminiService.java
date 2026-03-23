package com.devflow.visualizer.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GeminiService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${gemini.api.key}")
    private String apiKey;

    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent";

    public String analyzeArchitecture(String repoInfo, List<Map<String, Object>> tree) {
        String prompt = "Analyze the following repository file tree and organize it into logical components (Frontend, Backend, Database, Core Logic). " +
                "Identify data flow and potential bottlenecks. Return ONLY a JSON object with the following structure:\n" +
                "{\n" +
                "  \"projectIdea\": \"...\",\n" +
                "  \"summary\": \"...\",\n" +
                "  \"onboardingPath\": [{ \"step\": \"...\", \"file\": \"...\", \"reason\": \"...\" }],\n" +
                "  \"components\": [{\n" +
                "    \"name\": \"...\",\n" +
                "    \"description\": \"...\",\n" +
                "    \"layer\": \"Frontend|Backend|Database|External|Infrastructure|Core Logic\",\n" +
                "    \"dependencies\": [],\n" +
                "    \"responsibilities\": [],\n" +
                "    \"relevantFiles\": [],\n" +
                "    \"modificationGuide\": \"...\",\n" +
                "    \"blastRadius\": []\n" +
                "  }],\n" +
                "  \"dataFlow\": [{ \"from\": \"...\", \"to\": \"...\", \"description\": \"...\" }],\n" +
                "  \"bottlenecks\": [],\n" +
                "  \"contributionHistory\": \"...\",\n" +
                "  \"implementationTasks\": [{ \"title\": \"...\", \"description\": \"...\", \"difficulty\": \"Easy|Medium|Hard\", \"suggestedSteps\": [] }]\n" +
                "}\n\n" +
                "Repo: " + repoInfo + "\nFiles: " + tree.toString();

        return callGemini(prompt);
    }

    public String askCodebase(String query, String analysisContext) {
        String prompt = "You are an expert software architect. Based on this codebase analysis: " + analysisContext + 
                "\n\nAnswer the user query: " + query;
        return callGemini(prompt);
    }

    public String explainFile(String filePath, String content) {
        String prompt = "Explain the following file content in plain English, including its purpose and how it fits into the broader system.\n" +
                "File Path: " + filePath + "\nContent:\n" + content;
        return callGemini(prompt);
    }

    private String callGemini(String prompt) {
        String url = GEMINI_API_URL + "?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> content = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        part.put("text", prompt);
        content.put("parts", List.of(part));
        requestBody.put("contents", List.of(content));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
            Map<String, Object> firstCandidate = candidates.get(0);
            Map<String, Object> contentObj = (Map<String, Object>) firstCandidate.get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) contentObj.get("parts");
            return (String) parts.get(0).get("text");
        } catch (Exception e) {
            return "Error calling Gemini AI: " + e.getMessage();
        }
    }
}
