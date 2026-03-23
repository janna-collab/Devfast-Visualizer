# DevFlow Visualizer - [Backend]

The backend of **DevFlow Visualizer** is a robust [Spring Boot](https://spring.io/projects/spring-boot) application built to deconstruct GitHub codebases using high-fidelity AI analysis.

## 🏗️ Core Architecture

- **Pattern**: Controller-Service-Repository for clean separation of concerns.
- **Consolidation**: All public and internal endpoints are managed by the unified **[ApiController.java](./src/main/java/com/devflow/visualizer/controller/ApiController.java)**.
- **Security**: JWT-based authentication for user state persistence.
- **Database**: H2 (In-memory) or PostgreSQL configured for repository analysis persistence.

## 🛠️ Service Layer

The business logic is divided into four key services:

### 1. `GitHubService`
- **Purpose**: Fetches recursive file trees and commit history using the GitHub REST API.
- **Key Logic**: Handles pagination, file filtering, and tree traversal for complex repositories.

### 2. `GeminiService`
- **Purpose**: Communicates with Google's Gemini AI to analyze raw repository data.
- **Analysis Types**:
  - **Architecture Graphing**: Categorizing files into functional layers.
  - **Logic Explanations**: Transforming code into human-readable summaries.
  - **Impact Prediction**: Calculating the "Blast Radius" of potential changes.

### 3. `AnalysisService`
- **Purpose**: Orchestrates the deconstruction workflow.
- **Logic**: Combines raw GitHub data with AI insights to produce a structured `RepoAnalysis` object for the frontend.

### 4. `AuthService`
- **Purpose**: Handles user registration, login, and secure session management.

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Create a new developer account. |
| `/api/auth/login` | `POST` | Authenticate and receive a session token. |
| `/api/devflow/analyze-repo` | `POST` | Trigger a new architectural analysis. |
| `/api/devflow/ask-codebase` | `POST` | Consult the AI about the codebase context. |
| `/api/devflow/explain-file` | `POST` | Get a plain-English explanation of a file. |
| `/api/public/analyze` | `POST` | Start a public repository health scan. |

---

## ⚙️ Development

### Prerequisites
- Java 17+
- Maven 3.8+
- GitHub Personal Access Token (for extended rate limits)

### Scripts
Managed via the root `package.json`:
- `npm run backend:run`: Starts the Spring Boot application using Maven.
- `npm run backend:install`: Cleans and installs Maven dependencies.

## 🛡️ Best Practices
- **Rate-Limiting Aware**: Implements strategies to respect GitHub API limits.
- **Async Processing**: Long-running analyses are handled via background workers to maintain responsiveness.
