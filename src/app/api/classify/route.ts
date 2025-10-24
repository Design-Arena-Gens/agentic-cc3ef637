import { NextRequest, NextResponse } from 'next/server';
import { classifyWithDeepSeek, classifyHeuristic } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Invalid text provided' },
        { status: 400 }
      );
    }

    let result;

    // Try DeepSeek first if API key is available
    if (process.env.DEEPSEEK_API_KEY) {
      try {
        result = await classifyWithDeepSeek(text);
      } catch (error) {
        console.warn('DeepSeek classification failed, using fallback:', error);
        result = classifyHeuristic(text);
      }
    } else {
      // Use heuristic fallback
      result = classifyHeuristic(text);
    }

    return NextResponse.json({
      category: result.category,
      confidence: result.confidence,
      reasoning: result.reasoning,
      method: process.env.DEEPSEEK_API_KEY ? 'ai' : 'heuristic',
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { error: 'Failed to classify text' },
      { status: 500 }
    );
  }
}
