'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResourcesPage() {
  const router = useRouter();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const loadResources = async () => {
      try {
        const response = await fetch('/api/resources');
        const data = await response.json();
        setResources(data.resources || []);
      } catch (error) {
        console.error('Failed to load resources:', error);
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, []);

  const filteredResources = filter
    ? resources.filter((r) => r.category === filter)
    : resources;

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

      <h1 className="text-3xl font-bold mb-6">Support Resources</h1>

      <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
        <h2 className="font-bold text-red-800 mb-2">🚨 Emergency</h2>
        <p className="text-sm text-red-700 mb-2">
          If you are in immediate danger, please call emergency services:
        </p>
        <p className="text-2xl font-bold text-red-800">911 (US)</p>
      </div>

      <div className="mb-6">
        <label className="block font-semibold mb-2">Filter by Category</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2"
        >
          <option value="">All Categories</option>
          <option value="violence">Violence</option>
          <option value="discrimination">Discrimination</option>
          <option value="harassment">Harassment</option>
          <option value="safety_concern">Safety Concern</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Loading resources...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredResources.length === 0 ? (
            <div className="bg-white p-6 rounded-lg shadow text-center">
              <p className="text-gray-600">No resources found for this category.</p>
            </div>
          ) : (
            filteredResources.map((resource) => (
              <div key={resource.id} className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">{resource.name}</h3>
                    <p className="text-gray-700 mb-3">{resource.description}</p>

                    <div className="space-y-2 text-sm">
                      {resource.phone && (
                        <div>
                          <span className="font-semibold">Phone:</span>{' '}
                          <a
                            href={`tel:${resource.phone}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {resource.phone}
                          </a>
                        </div>
                      )}

                      {resource.website && (
                        <div>
                          <span className="font-semibold">Website:</span>{' '}
                          <a
                            href={resource.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:underline"
                          >
                            {resource.website}
                          </a>
                        </div>
                      )}

                      {resource.category && (
                        <div>
                          <span className="inline-block bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs capitalize">
                            {resource.category.replace('_', ' ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {resource.verified && (
                    <div className="ml-4">
                      <span className="inline-flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                        ✓ Verified
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="mt-8 bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">About These Resources</h3>
        <p className="text-sm text-gray-700">
          All listed organizations have been verified by our team. These resources are available
          24/7 and provide confidential support. If you need help, please don't hesitate to reach
          out.
        </p>
      </div>
    </main>
  );
}
