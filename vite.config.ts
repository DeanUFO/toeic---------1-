import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // This loads .env file content.
  const env = loadEnv(mode, '.', '');

  // Prioritize .env file, fallback to system environment variables (GitHub Actions Secrets)
  const rawApiKey = env.API_KEY || process.env.API_KEY;
  const apiKey = rawApiKey ? rawApiKey.trim() : '';

  // Log checking during build (visible in GitHub Actions logs)
  if (mode === 'production') {
    if (apiKey) {
      console.log('✅ API_KEY found during build (Length: ' + apiKey.length + ')');
    } else {
      console.warn('⚠️ WARNING: API_KEY is missing or empty during build!');
    }
  }

  return {
    plugins: [react()],
    base: './', 
    define: {
      // Injects the value at build time. 
      // If apiKey is undefined, it injects an empty string to prevent build errors, 
      // but the app will show a clear error message.
      'process.env.API_KEY': JSON.stringify(apiKey)
    }
  };
});