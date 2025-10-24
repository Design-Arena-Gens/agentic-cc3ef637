'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  getDoc,
} from 'firebase/firestore';
import { generateSymmetricKey, encryptSymmetric, decryptSymmetric, generateNonce } from '@/lib/chatCrypto';
import { encodeBase64 } from 'tweetnacl-util';

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const chatId = params.chatId as string;

  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [chatKey, setChatKey] = useState<Uint8Array | null>(null);

  useEffect(() => {
    if (!auth.currentUser) {
      router.push('/');
      return;
    }

    // Generate or retrieve chat key
    const storedKey = localStorage.getItem(`chat_key_${chatId}`);
    if (storedKey) {
      const keyBytes = new Uint8Array(
        atob(storedKey)
          .split('')
          .map((c) => c.charCodeAt(0))
      );
      setChatKey(keyBytes);
    } else {
      const newKey = generateSymmetricKey();
      setChatKey(newKey);
      localStorage.setItem(`chat_key_${chatId}`, btoa(String.fromCharCode(...newKey)));
    }

    // Subscribe to messages
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(msgs);
        setLoading(false);
      },
      (error) => {
        console.error('Messages subscription error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [chatId, router]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !auth.currentUser || !chatKey) return;

    setSending(true);
    try {
      const nonce = generateNonce();
      const encrypted = encryptSymmetric(newMessage, chatKey, nonce);

      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        sender: 'user',
        message: encrypted,
        nonce: encodeBase64(nonce),
        timestamp: new Date().toISOString(),
        expires: false,
      });

      setNewMessage('');
    } catch (error) {
      console.error('Send message error:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const decryptMessage = (msg: any): string => {
    if (!chatKey) return '[Decryption key not available]';

    try {
      const nonceBytes = new Uint8Array(
        atob(msg.nonce)
          .split('')
          .map((c) => c.charCodeAt(0))
      );
      const decrypted = decryptSymmetric(msg.message, chatKey, nonceBytes);
      return decrypted || '[Failed to decrypt]';
    } catch {
      return '[Decryption failed]';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading chat...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto flex flex-col">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-indigo-600 hover:underline"
        >
          ← Back
        </button>
      </div>

      <div className="bg-white rounded-lg shadow flex-1 flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-2xl font-bold">Support Chat</h1>
          <p className="text-sm text-gray-600">End-to-end encrypted</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <p className="text-center text-gray-500">No messages yet. Start the conversation!</p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <p>{decryptMessage(msg)}</p>
                  <p className="text-xs mt-1 opacity-75">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                    {msg.expires && ' • Expires'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
              disabled={sending}
            />
            <button
              onClick={handleSendMessage}
              disabled={sending || !newMessage.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Messages are encrypted on your device before sending
          </p>
        </div>
      </div>
    </main>
  );
}
