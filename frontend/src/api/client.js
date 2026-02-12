export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function analyzeResume({ file, jobDescription, role }) {
  const form = new FormData();
  form.append('file', file);
  form.append('jobDescription', jobDescription || '');
  form.append('role', role);

  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || 'Failed to analyze');
  }

  return res.json();
}
