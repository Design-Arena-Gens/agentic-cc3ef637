'use client';

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { signInAnonymously, signOut, sendSignInLinkToEmail } from 'firebase/auth';
import Link from 'next/link';
import StealthToggle from '@/components/StealthToggle';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAnonymousSignIn = async () => {
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
      alert('Sign in failed: ' + error.message);
    }
  };

  const handleEmailLinkSignIn = async () => {
    try {
      const actionCodeSettings = {
        url: window.location.origin,
        handleCodeInApp: true,
      };

      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email);
      setEmailSent(true);
    } catch (error: any) {
      alert('Failed to send email link: ' + error.message);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      alert('Sign out failed: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">SafeSpeak</h1>
        <p className="text-gray-600">Anonymous Reporting & Support Platform</p>
      </div>

      <div className="mb-6">
        <StealthToggle />
      </div>

      {!user ? (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-semibold mb-4">Get Started</h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Anonymous Access</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Sign in anonymously to submit reports without providing any personal information.
                </p>
                <button
                  onClick={handleAnonymousSignIn}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg"
                >
                  Continue Anonymously
                </button>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Email Link Sign In</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Sign in with your email to track your reports and access support chat.
                </p>
                {!emailSent ? (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <button
                      onClick={handleEmailLinkSignIn}
                      disabled={!email}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg disabled:opacity-50"
                    >
                      Send Link
                    </button>
                  </div>
                ) : (
                  <p className="text-green-600">Check your email for the sign-in link!</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="font-semibold mb-2">About SafeSpeak</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✓ Anonymous reporting with PII redaction</li>
              <li>✓ Client-side encryption for evidence</li>
              <li>✓ Blockchain-anchored timestamps</li>
              <li>✓ End-to-end encrypted support chat</li>
              <li>✓ Verified NGO resources</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-semibold mb-4">Welcome</h2>
            <p className="text-gray-600 mb-4">
              {user.isAnonymous ? 'Signed in anonymously' : `Signed in as ${user.email}`}
            </p>
            <button
              onClick={handleSignOut}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
            >
              Sign Out
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/report/new"
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-6 rounded-lg block text-center"
            >
              <h3 className="text-xl font-semibold mb-2">Submit Report</h3>
              <p className="text-sm">Create a new anonymous report</p>
            </Link>

            <Link
              href="/resources"
              className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-lg block text-center"
            >
              <h3 className="text-xl font-semibold mb-2">Get Support</h3>
              <p className="text-sm">Access verified NGO resources</p>
            </Link>

            <Link
              href="/settings"
              className="bg-gray-600 hover:bg-gray-700 text-white p-6 rounded-lg block text-center"
            >
              <h3 className="text-xl font-semibold mb-2">Settings</h3>
              <p className="text-sm">Manage your preferences</p>
            </Link>

            <Link
              href="/debug/uid"
              className="bg-yellow-600 hover:bg-yellow-700 text-white p-6 rounded-lg block text-center"
            >
              <h3 className="text-xl font-semibold mb-2">Debug UID</h3>
              <p className="text-sm">View your user ID</p>
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
