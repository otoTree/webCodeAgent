import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const projectId = params.id;
  const userId = 'default'; // Hardcoded as per other files

  try {
    let history = [];
    try {
      const historyContent = await storage.readFile(userId, projectId, '.agent/history.json');
      history = JSON.parse(historyContent);
    } catch (e) {
      // Ignore if file not found
    }

    let meta: any = {};
    try {
      const metaContent = await storage.readFile(userId, projectId, '.agent/meta.json');
      meta = JSON.parse(metaContent);
    } catch (e) {
      // Ignore
    }

    let files: any[] = [];
    try {
        const fileList = await storage.listFiles(userId, projectId);
        files = await Promise.all(
            fileList
                .filter(f => !f.startsWith('.agent/') && !f.includes('node_modules/'))
                .map(async f => {
                    try {
                        const content = await storage.readFile(userId, projectId, f);
                        return { path: f, content };
                    } catch (e) {
                        return null;
                    }
                })
        );
        files = files.filter(f => f !== null);
    } catch (e) {
        // Ignore
    }

    return NextResponse.json({ history, meta, files });
  } catch (error: any) {
    console.error('Error loading project state:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
