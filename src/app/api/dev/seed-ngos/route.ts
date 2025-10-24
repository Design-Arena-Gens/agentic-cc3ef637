import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/admin';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (token !== process.env.DEV_SEED_TOKEN) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const ngos = [
      {
        name: 'National Domestic Violence Hotline',
        phone: '1-800-799-7233',
        website: 'https://www.thehotline.org',
        description: '24/7 support for domestic violence victims',
        verified: true,
        category: 'violence',
      },
      {
        name: 'RAINN (Rape, Abuse & Incest National Network)',
        phone: '1-800-656-4673',
        website: 'https://www.rainn.org',
        description: 'Sexual assault support and resources',
        verified: true,
        category: 'violence',
      },
      {
        name: 'Crisis Text Line',
        phone: 'Text HOME to 741741',
        website: 'https://www.crisistextline.org',
        description: 'Free 24/7 crisis support via text',
        verified: true,
        category: 'safety_concern',
      },
      {
        name: 'The Trevor Project',
        phone: '1-866-488-7386',
        website: 'https://www.thetrevorproject.org',
        description: 'LGBTQ+ youth crisis intervention',
        verified: true,
        category: 'discrimination',
      },
      {
        name: 'Workplace Fairness',
        phone: '',
        website: 'https://www.workplacefairness.org',
        description: 'Employment rights and workplace discrimination resources',
        verified: true,
        category: 'harassment',
      },
    ];

    const batch = adminDb.batch();

    for (const ngo of ngos) {
      const docRef = adminDb.collection('ngo_resources').doc();
      batch.set(docRef, {
        ...ngo,
        createdAt: new Date().toISOString(),
      });
    }

    await batch.commit();

    return NextResponse.json({
      success: true,
      count: ngos.length,
    });
  } catch (error) {
    console.error('Seed NGOs error:', error);
    return NextResponse.json(
      { error: 'Failed to seed NGOs' },
      { status: 500 }
    );
  }
}
