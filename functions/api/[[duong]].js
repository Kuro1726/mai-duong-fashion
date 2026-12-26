// Máy chủ nhỏ cho trang quản lý ảnh.
// Khách chỉ đọc được /api/mau. Mọi việc khác nằm dưới /api/ql và phải đăng nhập.
const LOAI = ['khoac', 'len', 'somi', 'polo', 'quan', 'vay'];
const MAU = ['den', 'trang', 'ghi', 'be', 'nau', 'do', 'ruou', 'hong', 'cam', 'vang', 'reu', 'la', 'duong', 'than', 'tim', 'hoatiet'];
const NANG_NHAT = 1500000; // byte một ảnh, trang quản lý đã thu nhỏ trước khi gửi
const NHIEU_NHAT = 3000;   // số mẫu, để không đầy chỗ miễn phí
const BANH = '__Host-ql';

const tra = (d, ma = 200, them = {}) => new Response(JSON.stringify(d), {
  status: ma,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...them }
});
const loi = (cau, ma = 400) => tra({ loi: cau }, ma);
const bam = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))]
  .map(x => x.toString(16).padStart(2, '0')).join('');
const maNgauNhien = () => [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');

// Tên món được in thẳng ra trang nên bỏ mọi ký tự có thể thành mã HTML
const sachTen = t => typeof t === 'string'
  ? t.normalize('NFC').replace(/&/g, ' và ').replace(/[<>"'`\\\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)
  : '';
const docMau = d => {
  const ten = sachTen(d.ten);
  if (!ten) return ['Chưa có tên món.'];
  if (d.nhom !== 'nu' && d.nhom !== 'nam') return ['Chọn đồ nữ hoặc đồ nam.'];
  const loc = (ds, c) => { const chon = String(c || '').split(' '); return ds.filter(x => chon.includes(x)).join(' '); };
  return [null, { ten, nhom: d.nhom, loai: loc(LOAI, d.loai), sac: loc(MAU, d.sac), nb: d.nb === true || d.nb === '1' ? 1 : 0 }];
};

// Mật khẩu do máy tạo, kho chỉ giữ dấu vân có pha muối. Người dùng gõ hoa, thường, có gạch hay không đều được
const sachDn = t => typeof t === 'string' ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '').slice(0, 30) : '';
const sachMk = t => typeof t === 'string' ? t.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60) : '';
const bamMk = async (mk, muoi) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(mk), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(muoi), iterations: 10000 }, k, 256));
};
const hex = d => [...d].map(x => x.toString(16).padStart(2, '0')).join('');

const SAI_NHIEU_NHAT = 8;
const KHOA = 15 * 60000;      // gõ sai quá nhiều thì mạng đó chờ 15 phút
const PHIEN = 180 * 86400000; // máy nhớ 180 ngày

const vao = async (q, env) => {
  const d = await q.json().catch(() => null) || {};
  const nay = Date.now();
  // Khoá theo mạng đang gõ, không khoá tài khoản, để kẻ lạ không làm anh chị bị chặn theo
  const ip = q.headers.get('CF-Connecting-IP') || 'may-thu';
  const mang = await bam('mang ' + (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip));
  await env.SO.prepare('DELETE FROM thu WHERE het < ?').bind(nay).run();
  const { dem } = await env.SO.prepare('INSERT INTO thu (mang, dem, het) VALUES (?, 1, ?) ON CONFLICT (mang) DO UPDATE SET dem = dem + 1 RETURNING dem')
    .bind(mang, nay + KHOA).first();
  if (dem > SAI_NHIEU_NHAT) return loi('Sai nhiều lần quá. Chờ 15 phút rồi thử lại.', 429);

  const dn = sachDn(d.dn), mk = sachMk(d.mk);
  const tk = dn && mk ? await env.SO.prepare('SELECT dn, ten, muoi, bam FROM tai_khoan WHERE dn = ?').bind(dn).first() : null;
  // Sai tên hay sai mật khẩu đều tính như nhau và báo như nhau, để không dò được tên
  const ra = hex(await bamMk(mk || 'x', tk ? tk.muoi : 'khong-co'));
  const mau = tk ? tk.bam : '0'.repeat(64);
  let lech = 0;
  for (let i = 0; i < 64; i++) lech |= ra.charCodeAt(i) ^ mau.charCodeAt(i);
  if (!tk || lech) return loi('Sai tên hoặc mật khẩu.', 401);

  const k = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  await env.SO.batch([
    env.SO.prepare('DELETE FROM phien WHERE het < ?').bind(nay),
    env.SO.prepare('INSERT INTO phien (ma, dn, het) VALUES (?, ?, ?)').bind(await bam(k), tk.dn, nay + PHIEN),
    env.SO.prepare('DELETE FROM thu WHERE mang = ?').bind(mang)
  ]);
  return tra({ ten: tk.ten }, 200, { 'Set-Cookie': datBanh(k, PHIEN / 1000) });
};

const nguoiVao = async (k, env) => /^[A-Za-z0-9_-]{43}$/.test(k || '')
  ? env.SO.prepare('SELECT t.ten FROM phien p JOIN tai_khoan t ON t.dn = p.dn WHERE p.ma = ? AND p.het > ?').bind(await bam(k), Date.now()).first()
  : null;
const docBanh = q => (q.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(BANH + '='))?.slice(BANH.length + 1);
const datBanh = (k, giay) => `${BANH}=${k}; Path=/; Max-Age=${giay}; HttpOnly; Secure; SameSite=Strict`;

const viec = {
  async 'GET mau'(q, env) {
    const { results } = await env.SO.prepare('SELECT id, anh, ten, nhom, loai, sac, nb, an FROM mau ORDER BY tt DESC').all();
    return tra({ mau: results });
  },

  async 'POST them'(q, env, ai) {
    // chặn từ trước khi đọc, khỏi tốn sức với gói quá lớn
    if (!(+q.headers.get('Content-Length') <= NANG_NHAT + 20000)) return loi('Ảnh nặng quá, chọn ảnh khác giúp mình.', 413);
    const f = await q.formData();
    const [sai, m] = docMau({ ten: f.get('ten'), nhom: f.get('nhom'), loai: f.get('loai'), sac: f.get('sac'), nb: f.get('nb') });
    if (sai) return loi(sai);
    const tep = f.get('anh');
    if (!tep || typeof tep === 'string') return loi('Chưa có ảnh.');
    if (tep.size > NANG_NHAT) return loi('Ảnh nặng quá, chọn ảnh khác giúp mình.', 413);
    const d = new Uint8Array(await tep.arrayBuffer());
    const jpg = d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff;
    const chu = (a, b) => String.fromCharCode(...d.subarray(a, b));
    const webp = chu(0, 4) === 'RIFF' && chu(8, 12) === 'WEBP';
    if (!jpg && !webp) return loi('Tệp này không phải ảnh.');
    const { n } = await env.SO.prepare('SELECT COUNT(*) AS n FROM mau').first();
    if (n >= NHIEU_NHAT) return loi('Đã đầy chỗ. Xoá bớt mẫu cũ rồi đăng tiếp.', 409);
    const id = maNgauNhien();
    await env.ANH.put(id, d, { metadata: { loai: jpg ? 'image/jpeg' : 'image/webp' } });
    try {
      await env.SO.prepare('INSERT INTO mau (id, anh, ten, nhom, loai, sac, nb, an, tt, ai) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)')
        .bind(id, '/anh-dang/' + id, m.ten, m.nhom, m.loai, m.sac, m.nb, Date.now(), ai.ten).run();
    } catch (e) {
      await env.ANH.delete(id);
      throw e;
    }
    return tra({ id });
  },

  async 'POST sua'(q, env) {
    const d = await q.json();
    const [sai, m] = docMau(d);
    if (sai) return loi(sai);
    const r = await env.SO.prepare('UPDATE mau SET ten = ?, nhom = ?, loai = ?, sac = ?, nb = ?, an = ?, tt = CASE WHEN ? THEN ? ELSE tt END WHERE id = ?')
      .bind(m.ten, m.nhom, m.loai, m.sac, m.nb, d.an ? 1 : 0, d.dau ? 1 : 0, Date.now(), String(d.id)).run();
    return r.meta.changes ? tra({ ok: 1 }) : loi('Mẫu này không còn nữa.', 404);
  },

  // Nhận thứ tự mới của một nhóm mẫu. Các mẫu ngoài nhóm đứng yên chỗ cũ
  async 'POST xep'(q, env) {
    if (!(+q.headers.get('Content-Length') <= 200000)) return loi('Danh sách dài quá.', 413);
    const { ids } = await q.json().catch(() => null) || {};
    if (!Array.isArray(ids) || !ids.length || ids.length > NHIEU_NHAT || !ids.every(x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x))) return loi('Thứ tự gửi lên chưa đúng.');
    const nhom = new Set(ids);
    const { results: cu } = await env.SO.prepare('SELECT id, tt FROM mau ORDER BY tt DESC').all();
    if (nhom.size !== ids.length || cu.filter(m => nhom.has(m.id)).length !== ids.length) return loi('Danh sách vừa có thay đổi. Bấm Huỷ rồi sắp lại nhé.', 409);
    let k = 0;
    const moi = cu.map(m => nhom.has(m.id) ? ids[k++] : m.id);
    const tt = cu.map(m => m.tt);
    for (let i = tt.length - 2; i >= 0; i--) if (tt[i] <= tt[i + 1]) tt[i] = tt[i + 1] + 1;
    const truoc = new Map(cu.map(m => [m.id, m.tt]));
    const doi = moi.map((id, i) => [id, tt[i]]).filter(([id, t]) => truoc.get(id) !== t);
    if (doi.length) {
      await env.SO.prepare("UPDATE mau SET tt = x.t FROM (SELECT json_extract(value, '$[0]') AS id, json_extract(value, '$[1]') AS t FROM json_each(?)) AS x WHERE mau.id = x.id")
        .bind(JSON.stringify(doi)).run();
    }
    return tra({ ok: 1 });
  },

  // Chỉ xoá được mẫu đã ẩn, để lỡ tay một lần không mất ảnh
  async 'POST xoa'(q, env) {
    const { id } = await q.json();
    const r = await env.SO.prepare('DELETE FROM mau WHERE id = ? AND an = 1').bind(String(id)).run();
    if (!r.meta.changes) return loi('Ẩn mẫu trước rồi mới xoá được.', 409);
    if (/^[0-9a-f]{24}$/.test(id)) await env.ANH.delete(id);
    return tra({ ok: 1 });
  }
};

export async function onRequest({ request: q, env }) {
  const u = new URL(q.url);
  const duong = u.pathname.replace(/^\/api\//, '');
  try {
    if (duong === 'mau' && q.method === 'GET') {
      const { results } = await env.SO.prepare('SELECT anh, ten, nhom, loai, sac, nb FROM mau WHERE an = 0 ORDER BY tt DESC LIMIT 300').all();
      return tra({ mau: results }, 200, { 'Cache-Control': 'no-cache' });
    }
    if (!duong.startsWith('ql/')) return loi('Không có trang này.', 404);
    // Chặn trang lạ mượn điện thoại của anh chị để gửi lệnh
    if (q.method !== 'GET' && q.headers.get('Origin') !== u.origin) return loi('Không được phép.', 403);

    if (duong === 'ql/vao' && q.method === 'POST') return await vao(q, env);
    if (duong === 'ql/ra' && q.method === 'POST') {
      const k = docBanh(q);
      if (k) await env.SO.prepare('DELETE FROM phien WHERE ma = ?').bind(await bam(k)).run();
      return tra({ ok: 1 }, 200, { 'Set-Cookie': datBanh('', 0) });
    }

    const ai = await nguoiVao(docBanh(q), env);
    if (!ai) return loi('Đăng nhập lại nhé.', 401);
    const lam = viec[`${q.method} ${duong.slice(3)}`];
    return lam ? await lam(q, env, ai) : loi('Không có trang này.', 404);
  } catch (e) {
    // Nhật ký chỉ ghi lỗi gì, ở việc nào. Không ghi tên hay nội dung
    console.error('loi', q.method, duong.slice(0, 20), e && e.message);
    return loi('Có lỗi, thử lại sau một chút.', 500);
  }
}
