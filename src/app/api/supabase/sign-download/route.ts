import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';

export async function POST(request: NextRequest) {
  try {
    const { fileName } = await request.json();

    if (!fileName || typeof fileName !== 'string') {
      return NextResponse.json(
        { error: 'Invalid fileName provided' },
        { status: 400 }
      );
    }

    // Generate signed download URL (valid for 1 hour)
    const { data, error } = await supabaseAdmin.storage
      .from('evidence')
      .createSignedUrl(fileName, 3600);

    if (error) {
      console.error('Supabase signed download error:', error);
      return NextResponse.json(
        { error: 'Failed to generate signed download URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      signedUrl: data.signedUrl,
    });
  } catch (error) {
    console.error('Sign download error:', error);
    return NextResponse.json(
      { error: 'Failed to create signed download URL' },
      { status: 500 }
    );
  }
}
