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

    // Generate signed upload URL
    const { data, error } = await supabaseAdmin.storage
      .from('evidence')
      .createSignedUploadUrl(fileName);

    if (error) {
      console.error('Supabase signed upload error:', error);
      return NextResponse.json(
        { error: 'Failed to generate signed upload URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      signedUrl: data.signedUrl,
      path: data.path,
      token: data.token,
    });
  } catch (error) {
    console.error('Sign upload error:', error);
    return NextResponse.json(
      { error: 'Failed to create signed upload URL' },
      { status: 500 }
    );
  }
}
