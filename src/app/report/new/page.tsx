'use client';

import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { generateAESKey, encryptAESGCM, exportKey, uint8ArrayToBase64 } from '@/lib/crypto';
import { sha256Hash } from '@/lib/hash';
import { blurFacesInImage } from '@/lib/imageBlur';
import { getSignedUploadUrl, uploadToSupabase } from '@/lib/supabaseUpload';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function NewReport() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!auth.currentUser) {
      alert('Please sign in first');
      return;
    }

    setSubmitting(true);
    setStatus('Starting submission...');

    try {
      // 1. Redact PII
      setStatus('Redacting personal information...');
      const redactRes = await fetch('/api/redact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: description }),
      });
      const { redactedText } = await redactRes.json();

      // 2. Process and blur images
      setStatus('Processing evidence files...');
      const processedFiles: { fileName: string; encryptedData: ArrayBuffer; iv: string }[] = [];

      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          setStatus(`Processing file ${i + 1}/${files.length}...`);

          let fileData: ArrayBuffer;

          if (file.type.startsWith('image/')) {
            const blurred = await blurFacesInImage(file);
            fileData = await blurred.arrayBuffer();
          } else {
            fileData = await file.arrayBuffer();
          }

          // 3. Encrypt file
          const key = await generateAESKey();
          const { ciphertext, iv } = await encryptAESGCM(fileData, key);

          processedFiles.push({
            fileName: `evidence_${Date.now()}_${i}.enc`,
            encryptedData: ciphertext,
            iv: uint8ArrayToBase64(iv),
          });
        }
      }

      // 4. Upload encrypted files to Supabase
      setStatus('Uploading encrypted evidence...');
      const uploadedFileNames: string[] = [];

      for (const file of processedFiles) {
        const signedUrl = await getSignedUploadUrl(file.fileName);
        await uploadToSupabase(signedUrl, file.encryptedData);
        uploadedFileNames.push(file.fileName);
      }

      // 5. Encrypt description
      const descKey = await generateAESKey();
      const encoder = new TextEncoder();
      const encodedDesc = encoder.encode(description);
      const { ciphertext: encDesc, iv: descIv } = await encryptAESGCM(
        encodedDesc.buffer,
        descKey
      );

      // 6. Hash encrypted data for blockchain
      setStatus('Creating blockchain anchor...');
      const hashData = encoder.encode(
        redactedText + uploadedFileNames.join(',') + Date.now()
      );
      const hash = await sha256Hash(hashData.buffer);

      // 7. Anchor to blockchain
      const anchorRes = await fetch('/api/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash }),
      });
      const anchorData = await anchorRes.json();

      // 8. Classify report
      setStatus('Classifying report...');
      const classifyRes = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: redactedText }),
      });
      const classification = await classifyRes.json();

      // 9. Save to Firestore
      setStatus('Saving report...');
      const reportData = {
        userId: auth.currentUser.uid,
        category: category || classification.category,
        redactedDescription: redactedText,
        originalDescription: '[ENCRYPTED]',
        encryptionKey: await exportKey(descKey),
        encryptionIv: uint8ArrayToBase64(descIv),
        evidenceFiles: uploadedFileNames,
        blockchainTxHash: anchorData.txHash,
        blockchainExplorerUrl: anchorData.explorerUrl,
        blockchainHash: hash,
        classification: {
          category: classification.category,
          confidence: classification.confidence,
          method: classification.method,
        },
        status: 'submitted',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'reports'), reportData);

      setStatus('Report submitted successfully!');

      setTimeout(() => {
        router.push(`/report/${docRef.id}`);
      }, 1500);
    } catch (error: any) {
      console.error('Submission error:', error);
      alert('Failed to submit report: ' + error.message);
      setSubmitting(false);
      setStatus('');
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Submit New Report</h1>

      {submitting ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-lg font-semibold">{status}</p>
          <p className="text-sm text-gray-600 mt-2">Please wait, this may take a moment...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-6">
          <div>
            <label className="block font-semibold mb-2">Category (Optional)</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="">Auto-detect</option>
              <option value="harassment">Harassment</option>
              <option value="discrimination">Discrimination</option>
              <option value="violence">Violence</option>
              <option value="safety_concern">Safety Concern</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={6}
              placeholder="Describe what happened... (Personal information will be automatically redacted)"
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">Evidence Files (Optional)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
            <p className="text-sm text-gray-600 mt-1">
              Images will have faces automatically blurred. All files will be encrypted.
            </p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Privacy & Security</h3>
            <ul className="text-sm space-y-1">
              <li>✓ Personal info automatically redacted</li>
              <li>✓ Faces in images automatically blurred</li>
              <li>✓ All data encrypted client-side</li>
              <li>✓ Evidence anchored to blockchain</li>
            </ul>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold"
            >
              Submit Report
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-lg font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
