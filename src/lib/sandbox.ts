const SANDBOX_API = process.env.SANDBOX_API || "http://localhost:3001";
const SANDBOX_TOKEN = process.env.SANDBOX_TOKEN;

export interface Change {
    type: "add" | "modify" | "delete";
    path: string;
    url?: string;
}

export class SandboxService {
    async deploy(metaUrl: string, namespace: string = "default") {
        const res = await fetch(`${SANDBOX_API}/deploy`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${SANDBOX_TOKEN}`
            },
            body: JSON.stringify({
                metaUrl,
                namespace,
                strategy: "clean"
            })
        });
        
        if (!res.ok) {
            const error = await res.text();
            throw new Error(`Deployment failed: ${res.status} ${error}`);
        }
        const data = await res.json();
        console.log(`Deployment successful: ${JSON.stringify(data)}`);
        return data;
    }

    async patch(sandboxId: string, changes: Change[]) {
        const res = await fetch(`${SANDBOX_API}/patch`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${SANDBOX_TOKEN}`
            },
            body: JSON.stringify({
                sandboxId,
                reload: true,
                changes
            })
        });

        if (!res.ok) {
            const error = await res.text();
            throw new Error(`Patch failed: ${res.status} ${error}`);
        }
        
        return res.json();
    }

    async healthCheck() {
        const res = await fetch(`${SANDBOX_API}/health`, {
            headers: {
                "Authorization": `Bearer ${SANDBOX_TOKEN}`
            }
        });
        return res.status;
    }
}

export const sandbox = new SandboxService();
