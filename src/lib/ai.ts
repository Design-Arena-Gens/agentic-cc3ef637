export async function classifyWithDeepSeek(text: string): Promise<{
  category: string;
  confidence: number;
  reasoning?: string;
}> {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY not configured');
  }

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: 'You are a classifier for incident reports. Classify the following report into one of these categories: harassment, discrimination, violence, safety_concern, other. Respond with JSON: {"category": "...", "confidence": 0.0-1.0, "reasoning": "..."}',
        },
        {
          role: 'user',
          content: text,
        },
      ],
      temperature: 0.3,
      max_tokens: 150,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from DeepSeek');
  }

  try {
    return JSON.parse(content);
  } catch {
    // Fallback parsing
    return {
      category: 'other',
      confidence: 0.5,
      reasoning: 'Failed to parse AI response',
    };
  }
}

export function classifyHeuristic(text: string): {
  category: string;
  confidence: number;
  reasoning: string;
} {
  const lower = text.toLowerCase();

  const patterns = {
    harassment: /harass|bully|threaten|intimidat|stalk/i,
    discrimination: /discriminat|racist|sexist|bias|prejudice/i,
    violence: /violence|assault|attack|hurt|harm|weapon/i,
    safety_concern: /unsafe|danger|risk|concern|fear/i,
  };

  for (const [category, pattern] of Object.entries(patterns)) {
    if (pattern.test(lower)) {
      return {
        category,
        confidence: 0.7,
        reasoning: `Matched pattern for ${category}`,
      };
    }
  }

  return {
    category: 'other',
    confidence: 0.6,
    reasoning: 'No specific pattern matched',
  };
}
