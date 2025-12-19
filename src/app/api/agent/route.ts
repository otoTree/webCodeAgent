import { NextResponse } from 'next/server';
import { Agent } from '@/agent/agent';

export async function POST(req: Request) {
  try {
    const { prompt, agentId = 'default-agent', apiKey, baseUrl, model, systemPrompt } = await req.json();
    console.log('Request JSON:', { prompt, agentId, apiKey, baseUrl, model, systemPrompt });
    
    // We treat agentId as projectId for simplified isolation
    const agent = new Agent(
        { agentId, apiKey, baseUrl, model, systemPrompt }, 
        { userId: 'default', projectId: agentId }
    );

    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
        async start(controller) {
            try {
                await agent.chat(prompt, (data) => {
                    const json = JSON.stringify(data);
                    controller.enqueue(encoder.encode(json + '\n'));
                });
                controller.close();
            } catch (e) {
                console.error(e);
                const errorData = JSON.stringify({ error: (e as any).message });
                controller.enqueue(encoder.encode(errorData + '\n'));
                controller.close();
            }
        }
    });

    return new NextResponse(stream, {
        headers: {
            'Content-Type': 'application/x-ndjson',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        }
    });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
