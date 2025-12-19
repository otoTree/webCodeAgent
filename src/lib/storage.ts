import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: process.env.S3_REGION || "us-east-1",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME!;
const EXTERNAL_ENDPOINT = process.env.S3_EXTERNAL_ENDPOINT || process.env.S3_ENDPOINT;

export class StorageService {
  public getFileUrl(key: string) {
    const endpoint = EXTERNAL_ENDPOINT?.replace(/\/$/, "");
    return `${endpoint}/${BUCKET_NAME}/${key}`;
  }

  public getProjectFileUrl(userId: string, projectId: string, filePath: string) {
      return this.getFileUrl(`users/${userId}/projects/${projectId}/${filePath}`);
  }

  async listFiles(userId: string, projectId: string, prefix: string = ""): Promise<string[]> {
      const keyPrefix = `users/${userId}/projects/${projectId}/`;
      const command = new ListObjectsV2Command({
          Bucket: BUCKET_NAME,
          Prefix: keyPrefix + prefix
      });
      
      const res = await s3Client.send(command);
      if (!res.Contents) return [];
      
      return res.Contents
          .map(c => c.Key!)
          .filter(key => key.startsWith(keyPrefix))
          .map(key => key.slice(keyPrefix.length));
  }

  async readFile(userId: string, projectId: string, filePath: string): Promise<string> {
      const key = `users/${userId}/projects/${projectId}/${filePath}`;
      const command = new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key
      });
      
      try {
        const res = await s3Client.send(command);
        return await res.Body!.transformToString();
      } catch (e: any) {
          if (e.name === 'NoSuchKey') {
              throw new Error(`File not found: ${filePath}`);
          }
          throw e;
      }
  }

  async saveFile(userId: string, projectId: string, filePath: string, content: string | Buffer) {
    const key = `users/${userId}/projects/${projectId}/${filePath}`;
    // Simple content type detection
    let contentType = "text/plain";
    if (filePath.endsWith(".json")) contentType = "application/json";
    if (filePath.endsWith(".js") || filePath.endsWith(".ts") || filePath.endsWith(".jsx") || filePath.endsWith(".tsx")) contentType = "application/javascript";
    if (filePath.endsWith(".html")) contentType = "text/html";
    if (filePath.endsWith(".css")) contentType = "text/css";

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: content,
      ContentType: contentType,
    });
    await s3Client.send(command);
    return this.getFileUrl(key);
  }

  async saveProjectMeta(userId: string, projectId: string, files: { path: string, url: string }[]) {
     const meta = {
        entry: "src/index.ts", 
        files: files,
        bun: {
            version: "1.1.0",
            start: "bun run src/index.ts"
        }
     };
     const key = `users/${userId}/projects/${projectId}/meta.json`;
     const command = new PutObjectCommand({
         Bucket: BUCKET_NAME,
         Key: key,
         Body: JSON.stringify(meta, null, 2),
         ContentType: "application/json"
     });
     await s3Client.send(command);
     return this.getFileUrl(key);
  }
}

export const storage = new StorageService();
