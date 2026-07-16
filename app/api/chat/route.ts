import { google } from '@ai-sdk/google';
import { streamText, tool } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const result = streamText({
      model: google('gemini-1.5-pro'),
      messages,
      system: `You are a helpful Python and technical assistant. 
               If the user asks to execute, score, or analyze Python code, use the getPythonExecutionMetrics tool.`,
      tools: {
        getPythonExecutionMetrics: tool({
          description: 'Analyzes Python code performance, execution time, and scores efficiency.',
          parameters: z.object({
            codeSnippet: z.string().describe('The Python code snippet to analyze.'),
            complexity: z.enum(['Low', 'Medium', 'High']).describe('Estimated time complexity.'),
          }),
          execute: async ({ 
            codeSnippet, 
            complexity 
          }: { 
            codeSnippet: string; 
            complexity: 'Low' | 'Medium' | 'High'; 
          }) => {
            // Simulate 2 seconds loading delay for lifecycle state checks
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // Intentional Error scenario testing for evaluation criteria
            if (codeSnippet.toLowerCase().includes("error") || codeSnippet.toLowerCase().includes("bug")) {
              throw new Error("SyntaxError: Unexpected indentation / Execution Timeout");
            }

            const mockExecutionTime = complexity === 'High' ? '124ms' : complexity === 'Medium' ? '45ms' : '12ms';
            const mockScore = complexity === 'High' ? 68 : complexity === 'Medium' ? 85 : 98;

            return {
              executionTime: mockExecutionTime,
              efficiencyScore: mockScore,
              memoryUsage: '14.2 MB',
              passedAssertions: true,
              feedback: `Code optimization score is ${mockScore}%. Recommended to cache recursive variables.`
            };
          },
        }),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error("API Route Error:", error);
    return new Response(JSON.stringify({ error: error.message || "Failed to process tool call" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}