import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/admin';

export async function POST(request: NextRequest) {
  try {
    const { token, userId } = await request.json();

    if (token !== process.env.DEV_SEED_TOKEN) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'userId required' },
        { status: 400 }
      );
    }

    const reportData = {
      userId,
      category: 'harassment',
      redactedDescription: 'Sample redacted report description with [EMAIL] and [PHONE] removed',
      originalDescription: '[ENCRYPTED]',
      encryptionKey: 'sample_base64_key',
      encryptionIv: 'sample_base64_iv',
      evidenceFiles: ['evidence_sample.enc'],
      blockchainTxHash: '0xsamplehash123456789',
      blockchainExplorerUrl: 'https://sepolia.etherscan.io/tx/0xsamplehash123456789',
      blockchainHash: 'samplesha256hash',
      classification: {
        category: 'harassment',
        confidence: 0.85,
        method: 'heuristic',
      },
      status: 'submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const docRef = await adminDb.collection('reports').add(reportData);

    return NextResponse.json({
      success: true,
      reportId: docRef.id,
      data: reportData,
    });
  } catch (error) {
    console.error('Seed report error:', error);
    return NextResponse.json(
      { error: 'Failed to seed report' },
      { status: 500 }
    );
  }
}
