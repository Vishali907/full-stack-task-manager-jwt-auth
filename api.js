export async function api(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.details?.map((d) => `${d.field}: ${d.message}`).join(', ');
    throw new Error(detail || data.error || 'Cannot reach the server');
  }
  return data;
}
