import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/admin';

export async function GET() {
  try {
    const snapshot = await adminDb
      .collection('ngo_resources')
      .where('verified', '==', true)
      .orderBy('name')
      .get();

    const resources = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ resources });
  } catch (error) {
    console.error('Resources fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch resources' },
      { status: 500 }
    );
  }
}
