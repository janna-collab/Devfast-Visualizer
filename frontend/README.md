# DevFlow Visualizer - [Frontend]

The frontend of **DevFlow Visualizer** is a modern [Next.js](https://nextjs.org/) application built with the **App Router** and stylized with a premium **GitHub-inspired theme**.

## 🎨 Design System

- **Aesthetic**: GitHub Dark Dimmed / Modern OSS.
- **Styling**: Vanilla CSS with comprehensive color variables in `globals.css`.
- **Animations**: [Framer Motion](https://www.framer.com/motion/) (v11+ via `motion/react`) for smooth transitions and interactive elements.
- **Icons**: [Lucide React](https://lucide.dev/) for clean, functional iconography.

## 🏗️ Core Architecture

The frontend is structured to handle live architectural data and provide an interactive workspace for developers.

### Key Components

- **[App.tsx](./src/App.tsx)**: The main application entry point, managing complex view states (Landing, Auth, Role Selection, Analysis Dashboard).
- **[geminiService.ts](./src/services/geminiService.ts)**: Centralized service for communicating with the Spring Boot backend AI endpoints.
- **[globals.css](./app/globals.css)**: The single source of truth for the project's design tokens and typography.

## 🚀 Key Features

### 1. Interactive Architecture Visualizer
Uses a standardized graph-based approach to visualize system components categorized by layer (Frontend, Backend, Database).

### 2. Live Deconstruction
When a repository is analyzed, the frontend renders a live breakdown of:
- **System Hotspots**: Potential bottlenecks identified by AI.
- **Component Deep-Dives**: Detailed views of single modules, their responsibilities, and relevant files.
- **Impact Awareness**: A visual map showing how changes "blast" through the system.

### 3. Progressive Roadmap
Generates a step-by-step contribution guide for new developers, prioritizing "Easy" tasks to bridge the onboarding gap.

## ⚙️ Development

### Ports
The frontend is configured to run on **port 3001** to avoid conflicts with traditional local development servers on port 3000.

### Scripts
Managed via the root `package.json` for workspace consistency:
- `npm run dev`: Starts the Next.js dev server.
- `npm run build`: Generates the production bundle.
- `npm run lint`: Perfors ESLint checks.

---

## 🛠️ Tech Highlights

- **Dynamic Routing**: Leveraging Next.js App Router for optimal performance.
- **State Management**: React `useState` and `useEffect` hooks for lightweight, component-local state.
- **Markdown Support**: `react-markdown` for rendering AI-generated technical guides and documentation.
