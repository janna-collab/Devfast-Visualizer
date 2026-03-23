package com.devflow.visualizer.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GitHubService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${github.token:}")
    private String githubToken;

    public Map<String, Object> fetchRepoData(String repoUrl) {
        String[] parts = repoUrl.replace("https://github.com/", "").split("/");
        if (parts.length < 2) {
            throw new IllegalArgumentException("Invalid GitHub URL");
        }
        String owner = parts[0];
        String repo = parts[1];

        Map<String, Object> result = new HashMap<>();
        result.put("owner", owner);
        result.put("repo", repo);

        // Fetch recursive tree
        String treeUrl = String.format("https://api.github.com/repos/%s/%s/git/trees/main?recursive=1", owner, repo);
        // Fallback to master if main doesn't exist (simplified for now)
        try {
            ResponseEntity<Map> treeResponse = restTemplate.exchange(treeUrl, HttpMethod.GET, createHttpEntity(), Map.class);
            result.put("tree", treeResponse.getBody().get("tree"));
        } catch (Exception e) {
             String treeUrlMaster = String.format("https://api.github.com/repos/%s/%s/git/trees/master?recursive=1", owner, repo);
             ResponseEntity<Map> treeResponse = restTemplate.exchange(treeUrlMaster, HttpMethod.GET, createHttpEntity(), Map.class);
             result.put("tree", treeResponse.getBody().get("tree"));
        }

        // Fetch recent commits (last 31 days)
        String commitsUrl = String.format("https://api.github.com/repos/%s/%s/commits", owner, repo);
        ResponseEntity<List> commitsResponse = restTemplate.exchange(commitsUrl, HttpMethod.GET, createHttpEntity(), List.class);
        result.put("recentCommits", commitsResponse.getBody());

        return result;
    }

    public String getFileContent(String repoUrl, String filePath) {
        String[] parts = repoUrl.replace("https://github.com/", "").split("/");
        if (parts.length < 2) return "Invalid Repo URL";
        String owner = parts[0];
        String repo = parts[1];

        // Try 'main' then 'master'
        String[] branches = {"main", "master"};
        for (String branch : branches) {
            String url = String.format("https://raw.githubusercontent.com/%s/%s/%s/%s", owner, repo, branch, filePath);
            try {
                return restTemplate.getForObject(url, String.class);
            } catch (Exception e) {
                // Continue to next branch
            }
        }
        return "File not found or unreachable.";
    }

    private HttpEntity<String> createHttpEntity() {
        HttpHeaders headers = new HttpHeaders();
        if (githubToken != null && !githubToken.isEmpty()) {
            headers.set("Authorization", "token " + githubToken);
        }
        headers.set("Accept", "application/vnd.github.v3+json");
        return new HttpEntity<>(headers);
    }
}
