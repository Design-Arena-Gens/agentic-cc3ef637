import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/admin';

export async function POST(request: NextRequest) {
  try {
    const { token, reportId } = await request.json();

    if (token !== process.env.DEV_SEED_TOKEN) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!reportId) {
      return NextResponse.json(
        { error: 'reportId required' },
        { status: 400 }
      );
    }

    const chatId = `chat_${reportId}`;

    // Create chat document
    await adminDb.collection('chats').doc(chatId).set({
      reportId,
      createdAt: new Date().toISOString(),
      participants: ['user', 'support'],
    });

    // Add sample messages
    const messages = [
      {
        sender: 'support',
        message: 'Hello, how can we help you today? (This is encrypted)',
        timestamp: new Date().toISOString(),
        nonce: 'sample_nonce_1',
        expires: false,
      },
      {
        sender: 'user',
        message: 'I need help with my report (encrypted)',
        timestamp: new Date(Date.now() + 1000).toISOString(),
        nonce: 'sample_nonce_2',
        expires: false,
      },
    ];

    const batch = adminDb.batch();
    for (const msg of messages) {
      const docRef = adminDb
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .doc();
      batch.set(docRef, msg);
    }

    await batch.commit();

    return NextResponse.json({
      success: true,
      chatId,
      messagesCount: messages.length,
    });
  } catch (error) {
    console.error('Seed chat error:', error);
    return NextResponse.json(
      { error: 'Failed to seed chat' },
      { status: 500 }
    );
  }
}
