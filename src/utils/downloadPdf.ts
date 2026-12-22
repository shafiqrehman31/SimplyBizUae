/**
 * Fetches Simply Biz Company Profile PDF from fallback chain,
 * validates %PDF- magic bytes, and triggers a clean browser download.
 */
export async function downloadCompanyProfilePdf(): Promise<{ ok: boolean; error?: string }> {
  const candidates = ['/company-profile.pdf', '/booklet.pdf', '/api/booklet.pdf'];
  for (const url of candidates) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) continue;
      const buf = await resp.arrayBuffer();
      if (buf.byteLength < 5) continue;
      const header = new TextDecoder('ascii').decode(new Uint8Array(buf.slice(0, 5)));
      if (header !== '%PDF-') continue;

      const blob = new Blob([buf], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'simplybizuae-company-profile.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      return { ok: true };
    } catch {
      continue;
    }
  }
  return { ok: false, error: 'Unable to download Company Profile PDF right now.' };
}
