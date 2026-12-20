// Public, non-secret runtime flags for AlumniConnect.
// IMPORTANT: Never put private API keys (Gemini, OpenAI, Supabase service_role, etc.)
// in this file or anywhere inside the Expo frontend app.

export const APP_CONFIG = {
  appName: 'AlumniConnect',

  // Data backend mode:
  // - 'local-demo': Stores accounts and mentorship requests locally with AsyncStorage
  // - 'supabase' (future): Switch src/services/* to a real cloud backend next week
  dataMode: 'local-demo',

  // AI assistant mode:
  // - 'demo': Clearly labeled simulated career guidance + local alumni matching
  // - 'live-proxy' (future): Sends chat requests to YOUR server-side proxy endpoint
  aiMode: 'demo',

  // Leave null while running in Demo Mode.
  // Later, point this to a backend proxy URL (for example, a Supabase Edge Function
  // or local Node.js server) that keeps the AI API key on the server.
  aiProxyUrl: null,
};

export const IS_DEMO_DATA = APP_CONFIG.dataMode === 'local-demo';
export const IS_DEMO_AI = APP_CONFIG.aiMode === 'demo' || !APP_CONFIG.aiProxyUrl;
