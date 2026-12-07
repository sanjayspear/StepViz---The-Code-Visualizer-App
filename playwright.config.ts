import { defineConfig, devices } from '@playwright/test';

// A dedicated port, and never reuse a server already running there (it could be
// another project).
const PORT = 4317;

export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/`,
  },
  projects: [
    // Runs the Python tracer under Node with Pyodide (no browser needed).
    { name: 'tracer', testMatch: /(tracer|jstracer|explainer|java|cpp|c|switch|practice-questions|practice-python|practice-js|practice-java|practice-cpp|practice-c|practice-answers|share-link|quiz-questions|practice-ts|answer-comments|learnts-content|learnts-questions|learnts-quiz|learn-framework|learnpy-content|learnpy-questions|learn-progress|ai-setup|ai-prompt|ai-validate|ai-facts|ai-analogy|ai-pipeline|ask-glossary|ask-ai|ask-codegen|ask-markdown)\.spec\.ts/ },
    // The section 9 acceptance checklist, against the production build.
    { name: 'e2e', testMatch: /(acceptance|screen3|javascript|java-worker|java-app|cpp-app|c-app|practice-app|share-app|how-app|quiz-app|typescript-app|ligatures-app|editor-app|panel-app|code-theme-app|header-app|practice-progress-app|answer-scroll-app|answer-editor-app|run-app|learnts-app|learnts-lesson-app|learnts-quiz-app|learnts-a11y-app|learn-hub-app|learnpy-app|learnpy-quiz-app|learn-progress-app|learnpy-a11y-app|ai-app|ai-origin-app|list-pointers-app|ask-app|step-polish-app|ollama-prompt-app|editor-copy-reset-app|ask-shared-app)\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
