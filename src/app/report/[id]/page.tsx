'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { generateLegalPack } from '@/lib/legalPack';
import Link from 'next/link';

export default function ReportView() {
  const params = useParams();
  const router = useRouter();
  const reportId = params.id as string;

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    const loadReport = async () => {
      if (!auth.currentUser) {
        router.push('/');
        return;
      }

      try {
        const docRef = doc(db, 'reports', reportId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          alert('Report not found');
          router.push('/');
          return;
        }

        const data = docSnap.data();

        // Check access
        if (data.userId !== auth.currentUser.uid) {
          alert('Access denied');
          router.push('/');
          return;
        }

        setReport({ id: docSnap.id, ...data });
      } catch (error) {
        console.error('Load error:', error);
        alert('Failed to load report');
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [reportId, router]);

  const handleDownloadLegalPack = async () => {
    if (!report) return;

    setGeneratingPdf(true);
    try {
      const pdfBytes = await generateLegalPack({
        id: report.id,
        category: report.category,
        redactedDescription: report.redactedDescription,
        timestamp: report.createdAt,
        blockchainTxHash: report.blockchainTxHash,
        blockchainExplorerUrl: report.blockchainExplorerUrl,
      });

      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SafeSpeak_Report_${report.id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF');
    } finally {
      setGeneratingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading report...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Report not found</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.push('/')}
          className="text-indigo-600 hover:underline"
        >
          ← Back to Home
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Report Details</h1>
          <p className="text-sm text-gray-500">ID: {report.id}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-gray-700">Category</h3>
            <p className="capitalize">{report.category}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700">Status</h3>
            <p className="capitalize">{report.status}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700">Submitted</h3>
            <p>{new Date(report.createdAt).toLocaleString()}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700">Classification</h3>
            <p>
              {report.classification?.category} ({Math.round(report.classification?.confidence * 100)}% confidence)
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
          <p className="bg-gray-50 p-4 rounded">{report.redactedDescription}</p>
        </div>

        {report.evidenceFiles && report.evidenceFiles.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Evidence Files</h3>
            <ul className="list-disc list-inside">
              {report.evidenceFiles.map((file: string, idx: number) => (
                <li key={idx} className="text-sm text-gray-600">
                  {file} (encrypted)
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Blockchain Verification</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-semibold">Transaction Hash:</span>
              <p className="break-all text-gray-700">{report.blockchainTxHash}</p>
            </div>
            <div>
              <span className="font-semibold">Content Hash:</span>
              <p className="break-all text-gray-700">{report.blockchainHash}</p>
            </div>
            {report.blockchainExplorerUrl && (
              <a
                href={report.blockchainExplorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-indigo-600 hover:underline"
              >
                View on Etherscan →
              </a>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleDownloadLegalPack}
            disabled={generatingPdf}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {generatingPdf ? 'Generating...' : 'Download Legal Pack (PDF)'}
          </button>

          <Link
            href={`/chat/chat_${report.id}`}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold text-center"
          >
            Open Support Chat
          </Link>
        </div>
      </div>
    </main>
  );
}
