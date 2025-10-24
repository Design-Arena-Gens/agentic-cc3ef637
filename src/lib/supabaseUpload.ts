export async function uploadToSupabase(
  signedUrl: string,
  fileBuffer: ArrayBuffer,
  contentType: string = 'application/octet-stream'
): Promise<Response> {
  const response = await fetch(signedUrl, {
    method: 'PUT',
    body: fileBuffer,
    headers: {
      'Content-Type': contentType,
      'x-upsert': 'true',
    },
  });

  if (!response.ok) {
    throw new Error(`Supabase upload failed: ${response.statusText}`);
  }

  return response;
}

export async function getSignedUploadUrl(fileName: string): Promise<string> {
  const response = await fetch('/api/supabase/sign-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName }),
  });

  if (!response.ok) {
    throw new Error('Failed to get signed upload URL');
  }

  const data = await response.json();
  return data.signedUrl;
}

export async function getSignedDownloadUrl(fileName: string): Promise<string> {
  const response = await fetch('/api/supabase/sign-download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName }),
  });

  if (!response.ok) {
    throw new Error('Failed to get signed download URL');
  }

  const data = await response.json();
  return data.signedUrl;
}
