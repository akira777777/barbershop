// Netlify Functions adapter for Express backend
// This file wraps the Express app for Netlify serverless functions
import serverless from 'serverless-http';

// Set Netlify environment flag before importing app
process.env.NETLIFY = 'true';

// #region agent log
fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'netlify/functions/server.ts:8',message:'Netlify function handler initialized',data:{nodeEnv:process.env.NODE_ENV,hasDbUrl:!!process.env.DATABASE_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'netlify-deploy',hypothesisId:'A'})}).catch(()=>{});
// #endregion

// Import Express app
// Use ES module import (Netlify esbuild handles TypeScript transpilation)
import app from '../../backend/src/app.js';

// #region agent log
fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'netlify/functions/server.ts:18',message:'Express app imported, wrapping with serverless-http',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'netlify-deploy',hypothesisId:'B'})}).catch(()=>{});
// #endregion

// Wrap Express app with serverless-http
export const handler = serverless(app, {
    binary: ['image/*', 'application/pdf'],
});
