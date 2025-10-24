import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Invalid text provided' },
        { status: 400 }
      );
    }

    // PII patterns
    const patterns = [
      // Email
      { regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, replacement: '[EMAIL]' },
      // Phone (various formats)
      { regex: /\b(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, replacement: '[PHONE]' },
      // SSN
      { regex: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[SSN]' },
      // Credit card (simple)
      { regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, replacement: '[CREDIT_CARD]' },
      // Address (simplified - street number + name)
      { regex: /\b\d+\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct)\b/gi, replacement: '[ADDRESS]' },
      // Names (preceded by common titles or patterns) - simplified
      { regex: /\b(Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?\b/g, replacement: '[NAME]' },
    ];

    let redacted = text;
    for (const { regex, replacement } of patterns) {
      redacted = redacted.replace(regex, replacement);
    }

    return NextResponse.json({
      redactedText: redacted,
      redactionsCount: (text.length - redacted.length) > 0 ? 1 : 0,
    });
  } catch (error) {
    console.error('Redaction error:', error);
    return NextResponse.json(
      { error: 'Failed to redact text' },
      { status: 500 }
    );
  }
}
