import { storage } from "../src/lib/storage";
import { sandbox } from "../src/lib/sandbox";

async function verify() {
    console.log("Verifying setup...");
    
    // 1. Check S3
    try {
        console.log("Checking S3...");
        const url = await storage.saveFile("test-user", "test-project", "test.txt", "Hello World");
        console.log("S3 Write Success:", url);
    } catch (e: any) {
        console.error("S3 Failed:", e.message);
    }

    // 2. Check Sandbox
    try {
        console.log("Checking Sandbox Health...");
        const status = await sandbox.healthCheck();
        console.log("Sandbox Health Status:", status);
    } catch (e: any) {
        console.error("Sandbox Connection Failed:", e.message);
    }
}

verify();
