'use client';

import { useEffect, useState } from 'react';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function EmailLinkAuthHandler() {
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailLink = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        setStatus('processing');
        setMessage('Completing sign in...');

        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
          email = window.prompt('Please provide your email for confirmation');
        }

        if (!email) {
          setStatus('error');
          setMessage('Email is required to complete sign in');
          return;
        }

        try {
          await signInWithEmailLink(auth, email, window.location.href);
          window.localStorage.removeItem('emailForSignIn');
          setStatus('success');
          setMessage('Successfully signed in!');

          // Redirect after success
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
        } catch (error: any) {
          console.error('Email link sign in error:', error);
          setStatus('error');
          setMessage('Failed to sign in: ' + error.message);
        }
      }
    };

    handleEmailLink();
  }, []);

  if (status === 'idle') return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md">
        <h2 className="text-xl font-bold mb-4">
          {status === 'processing' && 'Processing...'}
          {status === 'success' && 'Success!'}
          {status === 'error' && 'Error'}
        </h2>
        <p className="text-gray-700">{message}</p>
        {status === 'success' && (
          <p className="text-sm text-gray-500 mt-2">Redirecting...</p>
        )}
      </div>
    </div>
  );
}
