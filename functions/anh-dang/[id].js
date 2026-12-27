// Trả ảnh cửa hàng đã đăng. Mỗi ảnh một mã riêng, không bao giờ đổi, nên máy khách được giữ lại lâu
export async function onRequestGet({ params, env }) {
  if (!/^[0-9a-f]{24}$/.test(params.id)) return new Response('Không có ảnh này', { status: 404 });
  const { value, metadata } = await env.ANH.getWithMetadata(params.id, { type: 'stream', cacheTtl: 86400 });
  if (!value) return new Response('Không có ảnh này', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(value, {
    headers: {
      'Content-Type': metadata.loai === 'image/jpeg' ? 'image/jpeg' : 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'"
    }
  });
}
