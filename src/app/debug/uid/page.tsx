'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';

export default function DebugUidPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [envStatus, setEnvStatus] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });

    // Fetch environment status
    fetch('/api/debug/env')
      .then((res) => res.json())
      .then((data) => setEnvStatus(data))
      .catch(console.error);

    return () => unsubscribe();
  }, []);

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-indigo-600 hover:underline"
        >
          ← Back
        </button>
      </div>

      <h1 className="text-3xl font-bold mb-6">Debug Information</h1>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Current User</h2>
          {user ? (
            <div className="space-y-2 font-mono text-sm">
              <div>
                <span className="font-bold">UID:</span> {user.uid}
              </div>
              <div>
                <span className="font-bold">Anonymous:</span> {user.isAnonymous ? 'Yes' : 'No'}
              </div>
              <div>
                <span className="font-bold">Email:</span> {user.email || 'N/A'}
              </div>
              <div>
                <span className="font-bold">Email Verified:</span>{' '}
                {user.emailVerified ? 'Yes' : 'No'}
              </div>
              <div>
                <span className="font-bold">Created:</span>{' '}
                {user.metadata.creationTime || 'Unknown'}
              </div>
              <div>
                <span className="font-bold">Last Sign In:</span>{' '}
                {user.metadata.lastSignInTime || 'Unknown'}
              </div>
            </div>
          ) : (
            <p className="text-gray-600">Not signed in</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Environment Status</h2>
          {envStatus ? (
            <div className="space-y-3">
              {Object.entries(envStatus).map(([category, values]: [string, any]) => (
                <div key={category}>
                  <h3 className="font-bold capitalize mb-1">{category}</h3>
                  <div className="pl-4 space-y-1">
                    {Object.entries(values).map(([key, configured]: [string, any]) => (
                      <div key={key} className="text-sm">
                        <span className="font-mono">{key}:</span>{' '}
                        <span
                          className={configured ? 'text-green-600' : 'text-red-600'}
                        >
                          {configured ? '✓ Configured' : '✗ Missing'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">Loading environment status...</p>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
          <h3 className="font-bold text-yellow-800 mb-2">⚠️ Debug Mode</h3>
          <p className="text-sm text-yellow-700">
            This page is for development and debugging purposes only. Do not share this
            information publicly.
          </p>
        </div>
      </div>
    </main>
  );
}
