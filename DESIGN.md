# Real-time Coding Platform Design Document

## 1. System Architecture

The platform is designed as a Microservices-based architecture enabling real-time code generation, storage, and deployment.

### High-Level Architecture

```mermaid
graph TD
    User[User / Browser] -->|Prompts| Platform[Platform Service (Next.js)]
    Platform -->|Generate Code| AI[AI Agent (DeepSeek)]
    Platform -->|Store Files| Storage[Object Storage (S3)]
    Platform -->|Deploy/Patch| Sandbox[Sandbox Service]
    User -->|View App| Sandbox
```

### Components

1.  **Platform Service (Agent)**
    -   **Tech Stack**: Next.js (React + API Routes), Bun.
    -   **Role**: Orchestrator. Handles user prompts, invokes AI, manages project state, interfaces with Storage and Sandbox.
    -   **Key Features**: AI Code Generation, Project Management, Deployment Triggering.

2.  **Storage Service**
    -   **Tech Stack**: S3 Compatible Storage (Sealos Object Storage / MinIO).
    -   **Role**: Persistent storage for user code and project metadata.
    -   **Structure**: `/users/{userId}/projects/{projectId}/...`
    -   **Features**: Versioning (via object versioning or path strategies), High Availability.

3.  **Sandbox Service (WebDeployment)**
    -   **Tech Stack**: Bun, Node.js.
    -   **Role**: Execution Environment.
    -   **Features**: Dynamic deployment from S3 URLs, Hot Patching (HMR-like), Isolation.

## 2. API Documentation

### 2.1 Platform API (New)

#### Generate & Deploy
-   **Endpoint**: `POST /api/agent`
-   **Description**: Generates code from a prompt, saves it, and deploys/updates the sandbox.
-   **Request**:
    ```json
    {
      "prompt": "Create a todo app",
      "userId": "user-123",
      "projectId": "optional-uuid",
      "sandboxId": "optional-uuid-for-update"
    }
    ```
-   **Response**:
    ```json
    {
      "projectId": "uuid",
      "metaUrl": "s3://...",
      "deployment": {
        "status": "success",
        "endpoint": "http://localhost:xxxxx",
        "sandboxId": "uuid"
      },
      "files": [...]
    }
    ```

### 2.2 Sandbox API (Reference)
*See `sandbox-api.md` for full details.*
-   `POST /deploy`: Deploy new instance.
-   `POST /patch`: Update running instance.
-   `GET /health`: Health check.

## 3. Storage Architecture

### Path Strategy
Files are stored with strict isolation:
`s3://{bucket}/users/{userId}/projects/{projectId}/{filePath}`

### Metadata Format (meta.json)
Defined in `example-meta.json`. Used by Sandbox to pull files.
```json
{
  "entry": "src/index.ts",
  "files": [
    {
      "path": "src/index.ts",
      "url": "https://s3.endpoint/bucket/users/.../src/index.ts"
    }
  ],
  "bun": {
    "version": "1.1.0",
    "start": "bun run src/index.ts"
  }
}
```

## 4. Environment Configuration

The system relies on the following environment variables (managed in `.env`):

```bash
# S3 Configuration
S3_ENDPOINT=https://objectstorageapi.bja.sealos.run
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=...
S3_REGION=us-east-1
S3_EXTERNAL_ENDPOINT=...

# Sandbox Configuration
SANDBOX_API=http://localhost:3001
SANDBOX_TOKEN=...

# AI Configuration
OPENAI_API_KEY=...
OPENAI_BASE_URL=https://api.deepseek.com/v1
OPENAI_MODEL=deepseek-chat
```

## 5. Deployment & Operations

### Prerequisites
-   Bun Runtime
-   Node.js (for Next.js)
-   Running Sandbox Service (port 3001)

### Start Platform
```bash
bun install
bun run dev
```

### Development Workflow
1.  User enters prompt in Web UI.
2.  Backend calls AI to generate file structure.
3.  Backend uploads files to S3.
4.  Backend calls Sandbox `/deploy` with `meta.json` URL.
5.  Sandbox pulls files, starts process, returns URL.
6.  Backend returns URL to UI.
7.  User sees live preview.
