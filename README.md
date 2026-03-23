# DevFlow Visualizer

**DevFlow Visualizer** is a powerful AI-driven helper designed to accelerate codebase understanding for developers new to a project. By combining structural analysis from the GitHub API with the intelligence of Gemini AI, it provides interactive maps, impact assessments, and step-by-step contribution guides.

## 🚀 Key Features

- **Instant Structural Mapping**: Fetches recursive file trees from any public GitHub repository.
- **AI Architecture Analysis**: Categorizes codebases into logical components (Frontend, Backend, Database, Core Logic).
- **Impact Awareness**: Predicts the "Blast Radius" of changes to specific files.
- **AI File Explainer**: Provides plain-English summaries of file logic and responsibilities.
- **GitHub Aesthetic**: A premium UI inspired by GitHub's modern design system.

## 🛠️ Technology Stack

- **Frontend**: [Next.js](https://nextjs.org/), React, Framer Motion, Lucide React.
- **Backend**: [Spring Boot](https://spring.io/projects/spring-boot), Java, Maven.
- **AI**: Google [Gemini AI](https://deepmind.google/technologies/gemini/).
- **External API**: GitHub REST API.

---

## 📂 Project Structure

The project is organized as a monorepo using **npm workspaces** to manage dependencies and dev servers centrally.

```text
devflow-visualizer/
├── frontend/             # Next.js Application
├── backend/              # Spring Boot Application (Java)
├── package.json          # Root workspace configuration
└── README.md             # This file
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** (v18+)
- **Java** (v17+)
- **Maven** (v3.8+)
- **npm** (v9+)

### Installation
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd devflow-visualizer
   ```

2. Install all dependencies (Frontend & Root):
   ```bash
   npm run install-all
   ```

### Running the Project
1. **Start the Frontend**:
   ```bash
   npm run dev
   ```
   *The application will be available at `http://localhost:3001`.*

2. **Start the Backend**:
   ```bash
   npm run backend:run
   ```
   *The API will be available at `http://localhost:8080`.*

---

## 📖 Detailed Documentation

- [**Frontend Documentation**](./frontend/README.md)
- [**Backend Documentation**](./backend/README.md)

---

## 🤝 Contribution

Contributions are welcome! Please refer to the specific module READMEs for technical details and contribution guidelines.
