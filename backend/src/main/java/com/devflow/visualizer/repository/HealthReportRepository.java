package com.devflow.visualizer.repository;

import com.devflow.visualizer.model.HealthReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HealthReportRepository extends JpaRepository<HealthReport, Long> {
    Optional<HealthReport> findByRepoUrl(String repoUrl);
}
