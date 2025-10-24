'use client';

import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import StealthToggle from '@/components/StealthToggle';

export default function SettingsPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error: any) {
      alert('Sign out failed: ' + error.message);
    }
  };

  const handleClearLocalData = () => {
    if (confirm('This will clear all local encryption keys and preferences. Continue?')) {
      localStorage.clear();
      alert('Local data cleared. You may need to re-authenticate.');
      router.push('/');
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-indigo-600 hover:underline"
        >
          ← Back
        </button>
      </div>

      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Privacy & Safety</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Stealth Mode</h3>
              <StealthToggle />
              <p className="text-sm text-gray-600 mt-1">
                Changes the browser tab title to appear neutral
              </p>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Quick Exit</h3>
              <p className="text-sm text-gray-600 mb-2">
                Press <kbd className="bg-gray-200 px-2 py-1 rounded">ESC</kbd> at any time to
                quickly exit to a neutral website
              </p>
              <p className="text-xs text-gray-500">
                Current redirect: {process.env.NEXT_PUBLIC_APP_STEALTH_NEUTRAL_URL || 'Google'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Account</h2>

          {auth.currentUser ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Current User</h3>
                <p className="text-sm text-gray-600">
                  {auth.currentUser.isAnonymous
                    ? 'Anonymous User'
                    : auth.currentUser.email || 'Authenticated User'}
                </p>
                <p className="text-xs text-gray-500">UID: {auth.currentUser.uid}</p>
              </div>

              <button
                onClick={handleSignOut}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <p className="text-gray-600">Not signed in</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Data Management</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Clear Local Data</h3>
              <p className="text-sm text-gray-600 mb-3">
                Remove all locally stored encryption keys and preferences
              </p>
              <button
                onClick={handleClearLocalData}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg"
              >
                Clear Local Data
              </button>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">About SafeSpeak</h3>
          <p className="text-sm text-gray-700 mb-2">
            SafeSpeak is a secure, anonymous reporting platform designed with your privacy and
            safety in mind.
          </p>
          <ul className="text-sm space-y-1">
            <li>✓ Client-side encryption</li>
            <li>✓ Blockchain verification</li>
            <li>✓ Anonymous reporting</li>
            <li>✓ Verified NGO resources</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
