/**
 * Sanitized public OpenAPI 3.0.3 & LLM specification for Zorvik AI.
 * Strictly excludes internal /api/v1/admin/* and /api/v1/manage/* endpoints and DB schemas.
 */

const ZORVIK_AI_OPENAPI = {
  openapi: "3.0.3",
  info: {
    title: "Zorvik AI Microservice API",
    version: "1.0.14",
    description:
      "Multi-model zero-cost AI orchestration API with SSE token streaming, intent-adaptive personas, sliding-window & long-term memory, RAG document injection, prompt enhancement, and multi-modal image/video synthesis.",
    contact: {
      name: "Zorvik Tech Engineering",
      url: "https://www.zorviktech.com/zorvik-ai/docs",
    },
  },
  servers: [
    { url: "https://ai.zorviktech.com", description: "Production Server" },
    { url: "http://localhost:3000", description: "Local Development Server" },
  ],
  tags: [
    { name: "Core Inference", description: "Chat completion, SSE streaming, and prompt optimization" },
    { name: "Models & Health", description: "Available LLM catalog, circuit status, and health" },
    { name: "Tenants", description: "Tenant verification and quota status" },
    { name: "Memory & Personalization", description: "Session context and long-term user memories" },
    { name: "Multi-Modal Generation", description: "Image and motion video generation endpoints" },
  ],
  components: {
    securitySchemes: {
      tenantId: {
        type: "apiKey",
        in: "header",
        name: "x-tenant-id",
        description: "Registered tenant identifier (defaults to public-guest when omitted).",
      },
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Optional Supabase user access token for persistent account sync.",
      },
    },
  },
  paths: {
    "/api/v1/chat": {
      post: {
        tags: ["Core Inference"],
        summary: "Chat Completion (JSON or SSE Stream)",
        security: [{ tenantId: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["prompt"],
                properties: {
                  prompt: { type: "string", description: "User query (alias: message)" },
                  mode: { type: "string", enum: ["auto", "genz", "deep", "code", "creative"], default: "auto" },
                  model: { type: "string", nullable: true, description: "Optional explicit model override" },
                  session_id: { type: "string", nullable: true },
                  stream: { type: "boolean", default: false },
                  history: { type: "array", items: { type: "object" } },
                  files: { type: "array", items: { type: "object" } },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "AI response or text/event-stream SSE token chunks" },
          400: { description: "Invalid payload or Security Shield prompt rejection" },
          429: { description: "IP or tenant rate limit exceeded" },
        },
      },
    },
    "/api/v1/chat/stream": {
      post: {
        tags: ["Core Inference"],
        summary: "Streaming Chat Completion (SSE)",
        security: [{ tenantId: [] }, { bearerAuth: [] }],
        responses: {
          200: { description: "Server-Sent Events stream terminating with data: [DONE]" },
        },
      },
    },
    "/api/v1/prompt/enhance": {
      post: {
        tags: ["Core Inference"],
        summary: "Prompt Optimization Engine",
        security: [{ tenantId: [] }],
        responses: {
          200: { description: "Refined, structured prompt text" },
        },
      },
    },
    "/api/v1/models": {
      get: {
        tags: ["Models & Health"],
        summary: "List Available Zero-Cost Models",
        responses: { 200: { description: "Active catalog and gateway operational status" } },
      },
    },
    "/api/v1/health": {
      get: {
        tags: ["Models & Health"],
        summary: "Microservice Health & Telemetry",
        responses: { 200: { description: "Health status, uptime, and tenant context" } },
      },
    },
    "/api/v1/tenants/verify": {
      post: {
        tags: ["Tenants"],
        summary: "Verify Tenant Credentials & Quotas",
        security: [{ tenantId: [] }],
        responses: { 200: { description: "Validated tenant configuration and limits" } },
      },
    },
    "/api/v1/user/memories": {
      get: {
        tags: ["Memory & Personalization"],
        summary: "Get User Memories & Preferences",
        responses: { 200: { description: "User profile preferences and stored memories" } },
      },
      post: {
        tags: ["Memory & Personalization"],
        summary: "Add Memory or Update Preferences",
        responses: { 200: { description: "Updated preferences and memory list" } },
      },
    },
    "/api/v1/user/memories/{id}": {
      delete: {
        tags: ["Memory & Personalization"],
        summary: "Delete Specific Memory or Clear All (id=all)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Remaining memories" } },
      },
    },
    "/api/v1/memory/session/{sessionId}": {
      delete: {
        tags: ["Memory & Personalization"],
        summary: "Reset Sliding Session Context",
        parameters: [{ name: "sessionId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Session memory cleared" } },
      },
    },
    "/api/v1/generate/image": {
      post: {
        tags: ["Multi-Modal Generation"],
        summary: "Generate Image (FLUX.1 / SDXL)",
        security: [{ tenantId: [] }],
        responses: { 200: { description: "Generated image URL or base64 payload" } },
      },
    },
    "/api/v1/generate/video": {
      post: {
        tags: ["Multi-Modal Generation"],
        summary: "Generate Motion Video (Wan 2.1 / CogVideoX)",
        security: [{ tenantId: [] }],
        responses: { 200: { description: "Generated video artifact metadata" } },
      },
    },
    "/api/v1/generate/models": {
      get: {
        tags: ["Multi-Modal Generation"],
        summary: "List Multi-Modal Image & Video Models",
        responses: { 200: { description: "Supported image and video generation engines" } },
      },
    },
  },
};

const ZORVIK_AI_LLM_TXT = `# Zorvik AI — Developer & LLM API Reference
> Base Production URL: https://ai.zorviktech.com/api/v1
> Interactive Docs: https://ai.zorviktech.com/docs
> OpenAPI Spec: https://ai.zorviktech.com/openapi.json

## 1. Authentication & Headers
- \`x-tenant-id\` (string, optional — defaults to \`public-guest\`): Registered tenant identifier and quota bucket.
- \`x-session-id\` (string, optional): Thread identifier for sliding-window session memory and rolling summary.
- \`x-user-id\` or \`x-guest-uuid\` (string, optional): Scope persistent user memories and personalization preferences.
- \`Authorization: Bearer <token>\` (optional): Supabase user JWT for authenticated persistence.

## 2. Core Endpoints (/api/v1)
- \`POST /chat\` & \`POST /chat/stream\`: Multi-model cascade completion with modes (\`auto\`, \`genz\`, \`deep\`, \`code\`, \`creative\`), RAG document \`files\`, and optional SSE streaming (\`stream: true\`).
- \`POST /prompt/enhance\`: Rewrites short raw prompts into structured high-precision instructions.
- \`GET /models\`: Lists active zero-cost models and OpenRouter gateway status.
- \`GET /health\`: Returns service health, version, uptime, and resolved tenant.
- \`POST /tenants/verify\`: Validates \`x-tenant-id\` and returns quota configuration.
- \`GET /user/memories\`, \`POST /user/memories\`, \`DELETE /user/memories/:id\`: Manage long-term memories & response preferences (pass \`id=all\` to clear).
- \`DELETE /memory/session/:sessionId\`: Clears sliding-window conversation history for a session.
- \`POST /generate/image\`, \`POST /generate/video\`, \`GET /generate/models\`: Multi-modal image and video generation pipelines.

## 3. Response & Rate-Limit Headers
- \`X-Model-Routed\`: Routed model identifier on non-streaming \`/chat\`.
- \`X-RateLimit-Limit\`, \`X-RateLimit-Remaining\`, \`X-RateLimit-Reset\`: Per-tenant sliding window telemetry.
`;

module.exports = { ZORVIK_AI_OPENAPI, ZORVIK_AI_LLM_TXT };
