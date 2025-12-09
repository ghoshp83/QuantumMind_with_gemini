import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

try {
  console.log("Attempting to mount React application...");
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
  console.log("React application mount scheduled.");
} catch (error) {
  console.error("Application crashed during mount:", error);
  rootElement.innerHTML = `<div style="color: #EF4444; padding: 20px; font-family: sans-serif; background: #0F172A; height: 100vh; display: flex; align-items: center; justify-content: center;">
    <div style="background: #1E293B; padding: 2rem; border-radius: 0.75rem; border: 1px solid rgba(239,68,68,0.2); max-width: 500px;">
      <h1 style="margin: 0 0 1rem 0; font-size: 1.25rem;">Application Startup Error</h1>
      <p style="color: #cbd5e1; margin-bottom: 1rem;">Failed to initialize the application.</p>
      <pre style="background: rgba(0,0,0,0.3); color: #fca5a5; padding: 1rem; border-radius: 0.5rem; overflow: auto; font-size: 0.875rem;">${error instanceof Error ? error.message : String(error)}</pre>
    </div>
  </div>`;
}