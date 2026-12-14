export interface AiDocParameter {
  name: string;
  location: 'header' | 'path' | 'body';
  type: string;
  required: boolean;
  description: string;
  example?: string;
}

export interface AiDocResponse {
  status: number;
  description: string;
  body: string;
}

export interface AiDocEndpoint {
  id: string;
  category: string;
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  title: string;
  description: string;
  authType: 'Tenant Header' | 'Tenant + User Scope' | 'Public';
  headers: { name: string; value: string; required: boolean; description: string }[];
  parameters: AiDocParameter[];
  requestBodyExample?: string;
  responses: AiDocResponse[];
  curlExample: string;
  tsExample: string;
  pythonExample: string;
}

export interface AiDocCategory {
  id: string;
  title: string;
  description: string;
  endpoints: AiDocEndpoint[];
}

export const AI_API_CATEGORIES: AiDocCategory[] = [
  {
    id: 'inference',
    title: 'Core Inference & Streaming',
    description:
      'Multi-model cascade routing, SSE token streaming, RAG document ingestion, and prompt optimization.',
    endpoints: [
      {
        id: 'chat-completion',
        category: 'inference',
        method: 'POST',
        path: '/api/v1/chat',
        title: 'Chat Completion (JSON / SSE)',
        description:
          'Generates a response through the zero-cost multi-provider cascade router with intent intelligence, sliding-window session memory, optional RAG document chunk retrieval, and real-time SSE token streaming when stream=true.',
        authType: 'Tenant Header',
        headers: [
          {
            name: 'Content-Type',
            value: 'application/json',
            required: true,
            description: 'JSON request body',
          },
          {
            name: 'x-tenant-id',
            value: 'zorviktech-main',
            required: false,
            description: 'Registered tenant identifier (defaults to public-guest if omitted)',
          },
          {
            name: 'x-session-id',
            value: 'session_12345',
            required: false,
            description: 'Session identifier for sliding-window conversation history',
          },
          {
            name: 'x-user-id / x-guest-uuid',
            value: 'user_uuid',
            required: false,
            description: 'User scope for long-term memory and custom instruction recall',
          },
          {
            name: 'Authorization',
            value: 'Bearer <supabase_jwt>',
            required: false,
            description: 'Optional authenticated Supabase user token',
          },
        ],
        parameters: [
          {
            name: 'prompt',
            location: 'body',
            type: 'string',
            required: true,
            description: 'User input prompt (alias: message). Filtered by Security Shield.',
            example: '"Write a debounce utility in TypeScript"',
          },
          {
            name: 'mode',
            location: 'body',
            type: 'string',
            required: false,
            description: 'Intent routing persona: "auto" (default), "genz", "deep", "code", or "creative".',
            example: '"code"',
          },
          {
            name: 'model',
            location: 'body',
            type: 'string | null',
            required: false,
            description: 'Optional explicit upstream model ID override.',
            example: '"gemini-2.0-flash"',
          },
          {
            name: 'session_id',
            location: 'body',
            type: 'string',
            required: false,
            description: 'Conversation thread UUID/ID (overrides x-session-id header).',
            example: '"session_12345"',
          },
          {
            name: 'stream',
            location: 'body',
            type: 'boolean',
            required: false,
            description: 'Set true to stream SSE chunks (text/event-stream) instead of buffered JSON.',
            example: 'false',
          },
          {
            name: 'history',
            location: 'body',
            type: 'Array<{ role, content }>',
            required: false,
            description: 'Optional client-supplied conversation turns overriding server sliding memory.',
          },
          {
            name: 'files',
            location: 'body',
            type: 'Array<{ name, mimeType?, data?, text? }>',
            required: false,
            description: 'Base64 or plain-text document attachments indexed via the RAG engine (top 3 chunks).',
          },
          {
            name: 'custom_instructions',
            location: 'body',
            type: 'string',
            required: false,
            description: 'Additional request-scoped system instructions merged with stored preferences.',
          },
        ],
        requestBodyExample: JSON.stringify(
          {
            prompt: 'Write a debounce function in TypeScript with unit tests',
            mode: 'code',
            session_id: 'session_12345',
            stream: false,
          },
          null,
          2
        ),
        responses: [
          {
            status: 200,
            description: 'Standard JSON completion response (also sets X-Model-Routed & X-RateLimit-* headers)',
            body: JSON.stringify(
              {
                response: 'Here is a typed debounce utility...',
                response_type: 'Code Intelligence',
                responseType: 'Code Intelligence',
                model: 'gemini-2.0-flash',
                provider: 'google',
                mode: 'code',
                session_id: 'session_12345',
                tokens_estimated: 320,
                latency_ms: 340,
                sources: [],
                tenant: { id: 'zorviktech-main', name: 'Zorvik-Tech Primary Platform' },
              },
              null,
              2
            ),
          },
          {
            status: 400,
            description: 'Missing prompt or blocked by Security Shield prompt injection filter',
            body: JSON.stringify(
              { error: 'Security Violation', message: 'Prompt contains restricted system manipulation sequences.' },
              null,
              2
            ),
          },
          {
            status: 429,
            description: 'IP or tenant per-minute rate limit exceeded',
            body: JSON.stringify(
              {
                error: 'Too Many Requests',
                message: 'Rate limit exceeded. Please wait 60 seconds before making further queries.',
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/chat \\\n  -H "Content-Type: application/json" \\\n  -H "x-tenant-id: zorviktech-main" \\\n  -d '{\n    "prompt": "Explain idempotent payment webhooks in 4 bullet points",\n    "mode": "deep",\n    "session_id": "sess_001"\n  }'`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/chat', {\n  method: 'POST',\n  headers: {\n    'Content-Type': 'application/json',\n    'x-tenant-id': 'zorviktech-main',\n  },\n  body: JSON.stringify({\n    prompt: 'Write a TypeScript debounce function',\n    mode: 'code',\n    session_id: 'sess_001',\n  }),\n});\nconst data = await res.json();\nconsole.log(data.model, data.response);`,
        pythonExample: `import requests\n\nres = requests.post(\n    "https://ai.zorviktech.com/api/v1/chat",\n    headers={"x-tenant-id": "zorviktech-main"},\n    json={"prompt": "Write a TypeScript debounce function", "mode": "code"},\n)\nprint(res.json()["response"])`,
      },
      {
        id: 'chat-stream',
        category: 'inference',
        method: 'POST',
        path: '/api/v1/chat/stream',
        title: 'Streaming Chat Completion (SSE)',
        description:
          'Dedicated Server-Sent Events endpoint that streams incremental token payloads (`{"token","content"}`) and finishes with a metadata summary event and `data: [DONE]`. Aborts upstream LLM streams immediately when the client disconnects.',
        authType: 'Tenant Header',
        headers: [
          { name: 'Content-Type', value: 'application/json', required: true, description: 'JSON payload' },
          { name: 'x-tenant-id', value: 'zorviktech-main', required: false, description: 'Tenant identifier' },
        ],
        parameters: [
          {
            name: 'prompt',
            location: 'body',
            type: 'string',
            required: true,
            description: 'Prompt text to stream.',
            example: '"Summarize microservice circuit breakers"',
          },
          {
            name: 'mode',
            location: 'body',
            type: 'string',
            required: false,
            description: '"auto" | "genz" | "deep" | "code" | "creative"',
            example: '"auto"',
          },
        ],
        requestBodyExample: JSON.stringify({ prompt: 'Explain SSE streaming briefly', mode: 'auto' }, null, 2),
        responses: [
          {
            status: 200,
            description: 'text/event-stream SSE token chunks',
            body: `data: {"token":"Server-Sent ","content":"Server-Sent "}\n\ndata: {"token":"Events...","content":"Events..."}\n\ndata: {"done":true,"model":"gemini-2.0-flash","responseType":"Neural Synthesis","provider":"google","latencyMs":290,"sources":[]}\n\ndata: [DONE]`,
          },
        ],
        curlExample: `curl -N -X POST https://ai.zorviktech.com/api/v1/chat/stream \\\n  -H "Content-Type: application/json" \\\n  -H "x-tenant-id: zorviktech-main" \\\n  -d '{"prompt":"Explain SSE streaming briefly","mode":"auto"}'`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/chat/stream', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'x-tenant-id': 'zorviktech-main' },\n  body: JSON.stringify({ prompt: 'Explain SSE streaming briefly', mode: 'auto' }),\n});\nconst reader = res.body!.getReader();\nconst decoder = new TextDecoder();\nwhile (true) {\n  const { value, done } = await reader.read();\n  if (done) break;\n  console.log(decoder.decode(value));\n}`,
        pythonExample: `import requests\n\nwith requests.post(\n    "https://ai.zorviktech.com/api/v1/chat/stream",\n    headers={"x-tenant-id": "zorviktech-main"},\n    json={"prompt": "Explain SSE streaming briefly"},\n    stream=True,\n) as r:\n    for line in r.iter_lines():\n        if line:\n            print(line.decode())`,
      },
      {
        id: 'prompt-enhance',
        category: 'inference',
        method: 'POST',
        path: '/api/v1/prompt/enhance',
        title: 'Prompt Optimization Engine',
        description:
          'Expands short or ambiguous thoughts into crisp, structured, production-ready prompts tailored to the target mode while preserving original user intent.',
        authType: 'Tenant Header',
        headers: [
          { name: 'Content-Type', value: 'application/json', required: true, description: 'JSON payload' },
          { name: 'x-tenant-id', value: 'zorviktech-main', required: false, description: 'Tenant identifier' },
        ],
        parameters: [
          {
            name: 'prompt',
            location: 'body',
            type: 'string',
            required: true,
            description: 'Raw prompt or rough idea to polish.',
            example: '"build landing page for photo studio"',
          },
          {
            name: 'mode',
            location: 'body',
            type: 'string',
            required: false,
            description: 'Target generation mode context (default: "auto").',
            example: '"code"',
          },
        ],
        requestBodyExample: JSON.stringify({ prompt: 'build landing page for photo studio', mode: 'code' }, null, 2),
        responses: [
          {
            status: 200,
            description: 'Polished prompt returned',
            body: JSON.stringify(
              {
                success: true,
                enhancedPrompt:
                  'Design a responsive Next.js landing page for a luxury wedding photography studio featuring a hero showcase, package comparison grid, and mobile-first inquiry drawer.',
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/prompt/enhance \\\n  -H "Content-Type: application/json" \\\n  -d '{"prompt":"build landing page for photo studio","mode":"code"}'`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/prompt/enhance', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ prompt: 'build landing page for photo studio', mode: 'code' }),\n});\nconst { enhancedPrompt } = await res.json();`,
        pythonExample: `res = requests.post(\n    "https://ai.zorviktech.com/api/v1/prompt/enhance",\n    json={"prompt": "build landing page for photo studio", "mode": "code"},\n)\nprint(res.json()["enhancedPrompt"])`,
      },
    ],
  },
  {
    id: 'models-health',
    title: 'Models, Health & Tenants',
    description: 'Inspect available zero-cost models, service health, and validate tenant quotas.',
    endpoints: [
      {
        id: 'list-models',
        category: 'models-health',
        method: 'GET',
        path: '/api/v1/models',
        title: 'List Active Models & Gateway Status',
        description: 'Fetches the active OpenRouter catalog, fallback models, and gateway health.',
        authType: 'Public',
        headers: [],
        parameters: [],
        responses: [
          {
            status: 200,
            description: 'Model catalog retrieved',
            body: JSON.stringify(
              {
                success: true,
                active_model: 'gemini-2.0-flash',
                models: [
                  { id: 'gemini-2.0-flash', name: 'Google Gemini 2.0 Flash', provider: 'Google AI Studio', tier: 'free' },
                  { id: 'llama-3.3-70b-versatile', name: 'Meta Llama 3.3 70B', provider: 'Groq Cloud', tier: 'free' },
                ],
                gateway: { provider: 'openrouter', status: 'operational', total_models: 12 },
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X GET https://ai.zorviktech.com/api/v1/models`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/models');\nconst { models } = await res.json();`,
        pythonExample: `models = requests.get("https://ai.zorviktech.com/api/v1/models").json()["models"]`,
      },
      {
        id: 'health-check',
        category: 'models-health',
        method: 'GET',
        path: '/api/v1/health',
        title: 'Service Health & Telemetry',
        description: 'Returns uptime, version, resolved tenant ID, and neural matrix status.',
        authType: 'Public',
        headers: [{ name: 'x-tenant-id', value: 'public-guest', required: false, description: 'Optional tenant ID' }],
        parameters: [],
        responses: [
          {
            status: 200,
            description: 'Service is healthy',
            body: JSON.stringify(
              {
                status: 'healthy',
                service: 'zorvik-ai-microservice',
                version: '1.0.12',
                uptime_seconds: 1284,
                tenant: 'public-guest',
                neural_matrix: { status: 'operational', active_cores: 4 },
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X GET https://ai.zorviktech.com/api/v1/health`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/health');\nconst health = await res.json();`,
        pythonExample: `health = requests.get("https://ai.zorviktech.com/api/v1/health").json()`,
      },
      {
        id: 'verify-tenant',
        category: 'models-health',
        method: 'POST',
        path: '/api/v1/tenants/verify',
        title: 'Verify Tenant & Quota Configuration',
        description: 'Validates x-tenant-id credentials and returns tier, rate limit, and monthly token quota.',
        authType: 'Tenant Header',
        headers: [{ name: 'x-tenant-id', value: 'zorviktech-main', required: true, description: 'Tenant ID to verify' }],
        parameters: [],
        responses: [
          {
            status: 200,
            description: 'Tenant verified',
            body: JSON.stringify(
              {
                valid: true,
                tenant: {
                  id: 'zorviktech-main',
                  name: 'Zorvik-Tech Primary Platform',
                  tier: 'enterprise',
                  rate_limit_per_minute: 300,
                  monthly_token_quota: 10000000,
                  is_active: true,
                },
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/tenants/verify \\\n  -H "x-tenant-id: zorviktech-main"`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/tenants/verify', {\n  method: 'POST',\n  headers: { 'x-tenant-id': 'zorviktech-main' },\n});`,
        pythonExample: `res = requests.post("https://ai.zorviktech.com/api/v1/tenants/verify", headers={"x-tenant-id": "zorviktech-main"})`,
      },
    ],
  },
  {
    id: 'memory',
    title: 'Memory & Personalization',
    description: 'Manage long-term user memories, response preferences, and sliding session context.',
    endpoints: [
      {
        id: 'get-memories',
        category: 'memory',
        method: 'GET',
        path: '/api/v1/user/memories',
        title: 'Get User Memories & Preferences',
        description: 'Retrieves saved custom instructions, tone preferences, and semantic user memories.',
        authType: 'Tenant + User Scope',
        headers: [
          { name: 'x-user-id / x-guest-uuid', value: 'user_123', required: false, description: 'User or guest scope' },
          { name: 'Authorization', value: 'Bearer <jwt>', required: false, description: 'Authenticated user JWT' },
        ],
        parameters: [],
        responses: [
          {
            status: 200,
            description: 'Memories retrieved',
            body: JSON.stringify(
              {
                success: true,
                preferences: { customInstructions: 'Prefer TypeScript examples.' },
                memories: [{ id: 'mem_1', text: 'Builds SaaS systems with Fastify and Next.js' }],
              },
              null,
              2
            ),
          },
        ],
        curlExample: `curl -X GET https://ai.zorviktech.com/api/v1/user/memories \\\n  -H "x-user-id: user_123"`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/user/memories', {\n  headers: { 'x-user-id': 'user_123' },\n});`,
        pythonExample: `res = requests.get("https://ai.zorviktech.com/api/v1/user/memories", headers={"x-user-id": "user_123"})`,
      },
      {
        id: 'add-memory',
        category: 'memory',
        method: 'POST',
        path: '/api/v1/user/memories',
        title: 'Add Memory or Update Preferences',
        description: 'Stores a new long-term user memory fact and/or updates personalization preferences.',
        authType: 'Tenant + User Scope',
        headers: [
          { name: 'Content-Type', value: 'application/json', required: true, description: 'JSON payload' },
          { name: 'x-user-id', value: 'user_123', required: false, description: 'Target user identifier' },
        ],
        parameters: [
          {
            name: 'text',
            location: 'body',
            type: 'string',
            required: false,
            description: 'Memory fact string to store.',
            example: '"Prefers concise bulleted answers"',
          },
          {
            name: 'preferences',
            location: 'body',
            type: 'object',
            required: false,
            description: 'Preference configuration (e.g. { customInstructions }).',
          },
        ],
        requestBodyExample: JSON.stringify(
          { text: 'Prefers concise TypeScript examples', preferences: { customInstructions: 'Always use strict types' } },
          null,
          2
        ),
        responses: [
          {
            status: 200,
            description: 'Memory saved',
            body: JSON.stringify({ success: true, memory: { id: 'mem_2', text: 'Prefers concise TypeScript examples' }, memories: [] }, null, 2),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/user/memories \\\n  -H "Content-Type: application/json" \\\n  -H "x-user-id: user_123" \\\n  -d '{"text":"Prefers concise TypeScript examples"}'`,
        tsExample: `await fetch('https://ai.zorviktech.com/api/v1/user/memories', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'x-user-id': 'user_123' },\n  body: JSON.stringify({ text: 'Prefers concise TypeScript examples' }),\n});`,
        pythonExample: `requests.post("https://ai.zorviktech.com/api/v1/user/memories", headers={"x-user-id": "user_123"}, json={"text": "Prefers concise TypeScript examples"})`,
      },
      {
        id: 'delete-memory',
        category: 'memory',
        method: 'DELETE',
        path: '/api/v1/user/memories/:id',
        title: 'Delete User Memory (or All)',
        description: 'Deletes a single memory by ID, or clears all user memories when :id is "all".',
        authType: 'Tenant + User Scope',
        headers: [{ name: 'x-user-id', value: 'user_123', required: false, description: 'Target user identifier' }],
        parameters: [
          {
            name: 'id',
            location: 'path',
            type: 'string',
            required: true,
            description: 'Memory ID to remove, or "all" to wipe every memory for this user.',
            example: '"all"',
          },
        ],
        responses: [
          { status: 200, description: 'Memory deleted', body: JSON.stringify({ success: true, memories: [] }, null, 2) },
        ],
        curlExample: `curl -X DELETE https://ai.zorviktech.com/api/v1/user/memories/mem_2 \\\n  -H "x-user-id: user_123"`,
        tsExample: `await fetch('https://ai.zorviktech.com/api/v1/user/memories/mem_2', {\n  method: 'DELETE',\n  headers: { 'x-user-id': 'user_123' },\n});`,
        pythonExample: `requests.delete("https://ai.zorviktech.com/api/v1/user/memories/mem_2", headers={"x-user-id": "user_123"})`,
      },
      {
        id: 'clear-session',
        category: 'memory',
        method: 'DELETE',
        path: '/api/v1/memory/session/:sessionId',
        title: 'Clear Sliding Session Context',
        description: 'Clears the Redis sliding-window history for a conversation thread.',
        authType: 'Tenant Header',
        headers: [{ name: 'x-tenant-id', value: 'zorviktech-main', required: false, description: 'Tenant identifier' }],
        parameters: [
          {
            name: 'sessionId',
            location: 'path',
            type: 'string',
            required: true,
            description: 'Session thread identifier to reset.',
            example: '"session_12345"',
          },
        ],
        responses: [
          {
            status: 200,
            description: 'Session cleared',
            body: JSON.stringify({ status: 'cleared', session_id: 'session_12345' }, null, 2),
          },
        ],
        curlExample: `curl -X DELETE https://ai.zorviktech.com/api/v1/memory/session/session_12345`,
        tsExample: `await fetch('https://ai.zorviktech.com/api/v1/memory/session/session_12345', { method: 'DELETE' });`,
        pythonExample: `requests.delete("https://ai.zorviktech.com/api/v1/memory/session/session_12345")`,
      },
    ],
  },
  {
    id: 'media',
    title: 'Multi-Modal Generation',
    description: 'Synthesize high-resolution images and motion clips through FLUX.1, SDXL, and video cores.',
    endpoints: [
      {
        id: 'generate-image',
        category: 'media',
        method: 'POST',
        path: '/api/v1/generate/image',
        title: 'Generate Image (FLUX.1 / SDXL)',
        description: 'Synthesizes an image from a text prompt and deducts 1,000 quota tokens from the tenant balance.',
        authType: 'Tenant Header',
        headers: [
          { name: 'Content-Type', value: 'application/json', required: true, description: 'JSON payload' },
          { name: 'x-tenant-id', value: 'zorviktech-main', required: false, description: 'Tenant identifier' },
        ],
        parameters: [
          { name: 'prompt', location: 'body', type: 'string', required: true, description: 'Visual scene prompt.' },
          { name: 'model', location: 'body', type: 'string', required: false, description: 'Target image model ID.' },
          { name: 'width', location: 'body', type: 'number', required: false, description: 'Output width in px.' },
          { name: 'height', location: 'body', type: 'number', required: false, description: 'Output height in px.' },
          { name: 'style', location: 'body', type: 'string', required: false, description: 'Optional style preset.' },
          { name: 'seed', location: 'body', type: 'number', required: false, description: 'Deterministic seed.' },
        ],
        requestBodyExample: JSON.stringify(
          { prompt: 'Minimalist studio lighting portrait on dark slate background', width: 1024, height: 1024 },
          null,
          2
        ),
        responses: [
          {
            status: 200,
            description: 'Generated image artifact',
            body: JSON.stringify({ success: true, url: 'https://...', model: 'flux-1-schnell' }, null, 2),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/generate/image \\\n  -H "Content-Type: application/json" \\\n  -H "x-tenant-id: zorviktech-main" \\\n  -d '{"prompt":"Minimalist obsidian product studio lighting","width":1024,"height":1024}'`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/generate/image', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'x-tenant-id': 'zorviktech-main' },\n  body: JSON.stringify({ prompt: 'Minimalist obsidian product studio lighting' }),\n});`,
        pythonExample: `res = requests.post("https://ai.zorviktech.com/api/v1/generate/image", headers={"x-tenant-id": "zorviktech-main"}, json={"prompt": "Minimalist obsidian product studio lighting"})`,
      },
      {
        id: 'generate-video',
        category: 'media',
        method: 'POST',
        path: '/api/v1/generate/video',
        title: 'Generate Motion Video',
        description: 'Synthesizes a short motion video clip and deducts 5,000 quota tokens from the tenant balance.',
        authType: 'Tenant Header',
        headers: [
          { name: 'Content-Type', value: 'application/json', required: true, description: 'JSON payload' },
          { name: 'x-tenant-id', value: 'zorviktech-main', required: false, description: 'Tenant identifier' },
        ],
        parameters: [
          { name: 'prompt', location: 'body', type: 'string', required: true, description: 'Motion scene prompt.' },
          { name: 'model', location: 'body', type: 'string', required: false, description: 'Video synthesis core.' },
          { name: 'duration', location: 'body', type: 'number', required: false, description: 'Clip duration in seconds.' },
          { name: 'aspectRatio', location: 'body', type: 'string', required: false, description: 'e.g. "16:9" or "9:16".' },
        ],
        requestBodyExample: JSON.stringify({ prompt: 'Slow camera dolly around warm amber glass prism', duration: 4, aspectRatio: '16:9' }, null, 2),
        responses: [
          {
            status: 200,
            description: 'Generated video payload',
            body: JSON.stringify({ success: true, videoUrl: 'https://...', model: 'wan-2.1' }, null, 2),
          },
        ],
        curlExample: `curl -X POST https://ai.zorviktech.com/api/v1/generate/video \\\n  -H "Content-Type: application/json" \\\n  -H "x-tenant-id: zorviktech-main" \\\n  -d '{"prompt":"Slow camera dolly around warm amber glass prism","aspectRatio":"16:9"}'`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/generate/video', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'x-tenant-id': 'zorviktech-main' },\n  body: JSON.stringify({ prompt: 'Slow camera dolly around warm amber glass prism', aspectRatio: '16:9' }),\n});`,
        pythonExample: `res = requests.post("https://ai.zorviktech.com/api/v1/generate/video", headers={"x-tenant-id": "zorviktech-main"}, json={"prompt": "Slow camera dolly around warm amber glass prism"})`,
      },
      {
        id: 'list-media-models',
        category: 'media',
        method: 'GET',
        path: '/api/v1/generate/models',
        title: 'List Media Generation Models',
        description: 'Returns supported image and video synthesis models.',
        authType: 'Public',
        headers: [],
        parameters: [],
        responses: [
          {
            status: 200,
            description: 'Supported media models',
            body: JSON.stringify({ imageModels: ['flux-1-schnell', 'sdxl'], videoModels: ['wan-2.1', 'cogvideox'] }, null, 2),
          },
        ],
        curlExample: `curl -X GET https://ai.zorviktech.com/api/v1/generate/models`,
        tsExample: `const res = await fetch('https://ai.zorviktech.com/api/v1/generate/models');`,
        pythonExample: `res = requests.get("https://ai.zorviktech.com/api/v1/generate/models")`,
      },
    ],
  },
];
