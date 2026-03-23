// Using backend API for Gemini interactions


export interface RepoNode {
  path: string;
  type: "blob" | "tree";
  size?: number;
}

export interface ArchitectureAnalysis {
  projectIdea: string;
  summary: string;
  onboardingPath: {
    step: string;
    file: string;
    reason: string;
  }[];
  components: {
    name: string;
    description: string;
    layer: "Frontend" | "Backend" | "Database" | "External" | "Infrastructure" | "Core Logic";
    dependencies: string[];
    responsibilities: string[];
    recentActivity?: string;
    relevantFiles: string[];
    modificationGuide: string;
    blastRadius: string[]; // Components affected if this one changes
  }[];
  dataFlow: {
    from: string;
    to: string;
    description: string;
  }[];
  bottlenecks: string[];
  contributionHistory: string;
  contributionGaps: {
    title: string;
    description: string;
    difficulty: "Easy" | "Medium" | "Hard";
    suggestedSteps: string[];
  }[];
}

const BACKEND_URL = "http://localhost:8080";

export async function login(email: string, password: string): Promise<any> {
  const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error("Invalid credentials");
  return response.json();
}

export async function register(name: string, email: string, password: string): Promise<any> {
  const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!response.ok) throw new Error("Registration failed");
  return response.json();
}

export async function analyzeRepository(repoUrl: string): Promise<ArchitectureAnalysis> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/devflow/architecture-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoUrl }),
    });

    if (!response.ok) {
      throw new Error("Failed to analyze architecture");
    }

    const data = await response.json();
    // The backend returns a string for 'analysis', we need to parse it if it's JSON
    const analysisResult = typeof data.analysis === 'string' ? JSON.parse(data.analysis.replace(/```json\n|```/g, '')) : data.analysis;
    return analysisResult;
  } catch (e) {
    console.error("Failed to analyze architecture", e);
    throw new Error("Failed to analyze architecture. Please try again.");
  }
}

export async function queryCodebase(query: string, analysis: ArchitectureAnalysis): Promise<string> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/devflow/ask-codebase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, analysis }),
    });

    if (!response.ok) {
      throw new Error("Failed to ask codebase");
    }

    const data = await response.json();
    return data.answer || "I'm sorry, I couldn't find an answer to that.";
  } catch (e) {
    console.error("Failed to ask codebase", e);
    return "Sorry, I encountered an error while analyzing the codebase.";
  }
}

export async function explainFile(filePath: string, content: string): Promise<string> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/devflow/explain-file`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filePath, content }),
    });

    if (!response.ok) {
      throw new Error("Failed to explain file");
    }

    const data = await response.json();
    return data.explanation || "No explanation available.";
  } catch (e) {
    console.error("Failed to explain file", e);
    return "Failed to explain the file.";
  }
}

export async function startHealthAnalysis(repoUrl: string): Promise<any> {
    const response = await fetch(`${BACKEND_URL}/api/public/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
    });
    return response.json();
}

export async function getHealthResult(repoUrl: string): Promise<any> {
    const response = await fetch(`${BACKEND_URL}/api/public/result?repoUrl=${encodeURIComponent(repoUrl)}`);
    return response.json();
}

export async function getFileContent(repoUrl: string, filePath: string): Promise<string> {
    const response = await fetch(`${BACKEND_URL}/api/devflow/file-content?repoUrl=${encodeURIComponent(repoUrl)}&filePath=${encodeURIComponent(filePath)}`);
    const data = await response.json();
    return data.content || "Could not fetch file content.";
}

