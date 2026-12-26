// Thử quậy phần đăng ảnh. Tạo tài khoản thử, rồi: node test/quan-ly.mjs <tên> <mật khẩu> [địa chỉ trang]
import { readFileSync } from 'node:fs';
const [, , dn, mk, G = 'http://localhost:8788'] = process.argv;
let hong = 0;
const la = (ten, dung) => { if (!dung) hong++; console.log(dung ? 'ok  ' : 'HỎNG', ten); };
const goi = (d, { m = 'POST', than, banh, goc = G } = {}) => fetch(G + d, {
  method: m, redirect: 'manual',
  headers: { ...(m === 'GET' ? {} : { Origin: goc }), ...(banh ? { Cookie: banh } : {}), ...(than && !(than instanceof FormData) ? { 'Content-Type': 'application/json' } : {}) },
  body: than instanceof FormData ? than : than && JSON.stringify(than)
});
const anh = readFileSync(new URL('../web/anh/len-1.webp', import.meta.url));
const mau = (them = {}) => { const f = new FormData(); for (const [a, b] of Object.entries({ ten: 'Áo thử', nhom: 'nam', loai: 'len', sac: 'den be', nb: '0', anh: new Blob([anh]), ...them })) f.set(a, b); return f; };
const congKhai = async () => (await (await goi('/api/mau', { m: 'GET' })).json()).mau;

// Người lạ
for (const [d, m] of [['ql/mau', 'GET'], ['ql/them', 'POST'], ['ql/sua', 'POST'], ['ql/xoa', 'POST']]) la(`người lạ ${d} bị chặn`, (await goi('/api/' + d, { m, than: m === 'GET' ? undefined : { id: 'nu-1' } })).status === 401);
for (const [ten, d] of [['sai mật khẩu', { dn, mk: 'aaaa-bbbb-cccc' }], ['mật khẩu kiểu lạ', { dn, mk: { a: 1 } }], ['chèn SQL vào tên', { dn: "' OR 1=1 --", mk }], ['bỏ trống', {}]]) {
  const r = await goi('/api/ql/vao', { than: d });
  la(`${ten} bị chặn`, r.status === 401 && !r.headers.get('set-cookie') && (await r.json()).loi === 'Sai tên hoặc mật khẩu.');
}
la('phiên bịa bị chặn', (await goi('/api/ql/mau', { m: 'GET', banh: '__Host-ql=' + 'B'.repeat(43) })).status === 401);

for (const d of ['/wrangler.jsonc', '/kho/tao-so.sql', '/functions/api/[[duong]].js', '/cong-cu/tao-link.mjs', '/GHI-CHU.md', '/.git/config', '/.wrangler/lenh.sql']) {
  const r = await goi(d, { m: 'GET' });
  la(`không lộ tệp ${d}`, r.status === 404 || /<!DOCTYPE html>/i.test(await r.text()));
}
const trang = await goi('/quan-ly/', { m: 'GET' });
la('trang quản lý cấm mã lạ, cấm nhúng', /script-src 'self'/.test(trang.headers.get('content-security-policy')) && trang.headers.get('x-frame-options') === 'DENY' && /noindex/.test(trang.headers.get('x-robots-tag')));

// Đăng nhập
const v = await goi('/api/ql/vao', { than: { dn: dn.toUpperCase() + ' ', mk: mk.toUpperCase() } });
const c = v.headers.get('set-cookie') || '';
la('đúng mật khẩu thì vào được', v.status === 200);
la('phiên khoá kỹ', /HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Strict/.test(c));
const banh = c.split(';')[0];
la('trang lạ mượn phiên bị chặn', (await goi('/api/ql/xoa', { banh, than: { id: 'nu-1' }, goc: 'https://la.example' })).status === 403);

// Đăng
const dau = (await congKhai()).length;
la('tệp không phải ảnh bị chặn', (await goi('/api/ql/them', { banh, than: mau({ anh: new Blob(['<script>alert(1)</script>'], { type: 'image/webp' }) }) })).status === 400);
la('ảnh quá nặng bị chặn', (await goi('/api/ql/them', { banh, than: mau({ anh: new Blob([anh, new Uint8Array(1600000)]) }) })).status === 413);
la('ảnh SVG có mã bị chặn', (await goi('/api/ql/them', { banh, than: mau({ anh: new Blob(['<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'], { type: 'image/svg+xml' }) }) })).status === 400);
la('chèn SQL vào mã món không ăn', (await goi('/api/ql/xoa', { banh, than: { id: "x' OR an=0 --" } })).status === 409 && (await congKhai()).length === dau);
la('đọc lệnh bằng kiểu GET bị chặn', (await goi('/api/ql/xoa?id=nu-1', { m: 'GET', banh })).status === 404);
la('thiếu tên bị chặn', (await goi('/api/ql/them', { banh, than: mau({ ten: '  <> ' }) })).status === 400);
la('nhóm lạ bị chặn', (await goi('/api/ql/them', { banh, than: mau({ nhom: 'x' }) })).status === 400);
const t = await goi('/api/ql/them', { banh, than: mau({ ten: 'Áo <img src=x onerror=alert(1)> & mũ', loai: 'len "><b> la' }) });
const { id } = await t.json();
la('đăng được', t.status === 200 && /^[0-9a-f]{24}$/.test(id));
let ds = await congKhai();
la('mẫu mới đứng đầu', ds.length === dau + 1 && ds[0].anh === '/anh-dang/' + id);
la('tên bỏ hết mã HTML', !/[<>"'&]/.test(ds[0].ten) && ds[0].loai === 'len');
const a = await goi('/anh-dang/' + id, { m: 'GET' });
la('màu giữ đúng', ds[0].sac === 'den be');
la('ảnh lấy về y nguyên', a.headers.get('content-type') === 'image/webp' && Buffer.compare(Buffer.from(await a.arrayBuffer()), anh) === 0);
la('ảnh không có thì 404', (await goi('/anh-dang/' + '0'.repeat(24), { m: 'GET' })).status === 404 && (await goi('/anh-dang/..%2f', { m: 'GET' })).status === 404);

// Ẩn, xoá
la('đang hiện thì không xoá được', (await goi('/api/ql/xoa', { banh, than: { id } })).status === 409);
la('ẩn được', (await goi('/api/ql/sua', { banh, than: { id, ten: 'Áo thử', nhom: 'nam', loai: 'len', sac: 'do "><b> la', an: true } })).status === 200);
la('ẩn rồi khách không thấy', !(await congKhai()).some(m => m.anh.includes(id)));
{ const m = (await (await goi('/api/ql/mau', { m: 'GET', banh })).json()).mau.find(x => x.id === id); la('màu lạ bị bỏ', m.sac === 'do la' && m.an === 1); }
la('xoá được', (await goi('/api/ql/xoa', { banh, than: { id } })).status === 200);
la('sửa mẫu đã xoá báo 404', (await goi('/api/ql/sua', { banh, than: { id, ten: 'a', nhom: 'nam' } })).status === 404);
la('không lộ gì thừa', Object.keys((await congKhai())[0]).sort().join() === 'anh,loai,nb,nhom,sac,ten');
// Sắp xếp, xong trả lại như cũ
{
  const lay = async () => (await (await goi('/api/ql/mau', { m: 'GET', banh })).json()).mau.map(m => m.id);
  const xep = ids => goi('/api/ql/xep', { banh, than: { ids } });
  const goc = await lay();
  la('người lạ không sắp xếp được', (await goi('/api/ql/xep', { than: { ids: goc } })).status === 401);
  la('thứ tự kiểu lạ bị chặn', (await Promise.all([xep([]), xep('a'), xep([1]), xep(["a' OR 1=1 --"]), xep({ a: 1 })])).every(r => r.status === 400));
  la('mã trùng hoặc không có bị chặn', (await xep([goc[0], goc[0]])).status === 409 && (await xep([goc[0], 'khong-co'])).status === 409);
  la('chặn rồi thì thứ tự vẫn nguyên', (await lay()).join() === goc.join());
  const it = [goc[4], goc[1], goc[7]];
  la('sắp xếp một nhóm được', (await xep(it)).status === 200);
  const sau = await lay();
  la('mẫu ngoài nhóm đứng yên', sau[1] === goc[4] && sau[4] === goc[1] && sau[7] === goc[7] && goc.every((x, i) => [1, 4, 7].includes(i) || sau[i] === x));
  await xep(goc);
  la('trả lại thứ tự cũ', (await lay()).join() === goc.join());
}
// Thoát, rồi gõ sai dồn dập
await goi('/api/ql/ra', { banh, than: {} });
la('thoát rồi phiên cũ hết dùng', (await goi('/api/ql/mau', { m: 'GET', banh })).status === 401);
const ma = [];
for (let n = 0; n < 9; n++) ma.push((await goi('/api/ql/vao', { than: { dn, mk: 'sai' + n } })).status);
la('gõ sai 8 lần thì bị khoá', ma.slice(0, 8).every(x => x === 401) && ma[8] === 429);
la('đang khoá thì mật khẩu đúng cũng phải chờ', (await goi('/api/ql/vao', { than: { dn, mk } })).status === 429);
console.log(hong ? `${hong} bài HỎNG` : 'Tất cả đều đúng');
process.exit(hong ? 1 : 0);
