import { NextResponse } from 'next/server';

export async function GET() {
  const envStatus = {
    firebase: {
      apiKey: !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: !!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      serviceAccount: !!process.env.FIREBASE_SERVICE_ACCOUNT,
    },
    supabase: {
      url: !!process.env.SUPABASE_URL,
      serviceRole: !!process.env.SUPABASE_SERVICE_ROLE,
    },
    blockchain: {
      rpcUrl: !!process.env.SEPOLIA_RPC_URL,
      privateKey: !!process.env.SEPOLIA_PRIVATE_KEY,
    },
    ai: {
      deepseek: !!process.env.DEEPSEEK_API_KEY,
    },
    chat: {
      ngoPublicKey: !!process.env.NGO_PUBLIC_KEY_B64,
    },
    dev: {
      seedToken: !!process.env.DEV_SEED_TOKEN,
    },
  };

  return NextResponse.json(envStatus);
}
