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

    const { error } = await supabaseAdmin.storage
      .from('evidence')
      .remove([fileName]);

    if (error) {
      console.error('Supabase remove error:', error);
      return NextResponse.json(
        { error: 'Failed to remove file' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Remove error:', error);
    return NextResponse.json(
      { error: 'Failed to remove file' },
      { status: 500 }
    );
  }
}
