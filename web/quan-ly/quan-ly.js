{
const $ = i => document.getElementById(i);
const LOAI = [['khoac', 'Áo khoác'], ['len', 'Áo len, nỉ'], ['somi', 'Sơ mi, áo kiểu'], ['polo', 'Polo'], ['quan', 'Quần'], ['vay', 'Chân váy']];
const MAU = [
  ['den', 'Đen', '#1d1b1c'], ['trang', 'Trắng', '#ffffff'], ['ghi', 'Ghi', '#8d8f92'], ['be', 'Be', '#dcc7a6'],
  ['nau', 'Nâu', '#6b4630'], ['do', 'Đỏ', '#c3222b'], ['ruou', 'Đỏ rượu', '#5e1a2b'], ['hong', 'Hồng', '#eeb0b9'],
  ['cam', 'Cam', '#e07b39'], ['vang', 'Vàng', '#e9bf45'], ['reu', 'Xanh rêu', '#4d5a3a'], ['la', 'Xanh lá', '#3f8f5b'],
  ['duong', 'Xanh dương', '#3b6fb5'], ['than', 'Tím than', '#232b47'], ['tim', 'Tím', '#7d5a9e'],
  ['hoatiet', 'Kẻ, hoa', 'repeating-linear-gradient(45deg,#6b4630 0 3px,#f1e8db 3px 6px)']
];
const don = $('don'), hop = $('hop');
let mau = [], loc = 'nb', dangSua = null, hang = [], tong = 0, ban = false;

const goi = async (viec, than) => {
  let r;
  try {
    r = await fetch('/api/ql/' + viec, than === undefined ? {} : {
      method: 'POST',
      ...(than instanceof FormData ? { body: than } : { body: JSON.stringify(than), headers: { 'Content-Type': 'application/json' } })
    });
  } catch { throw new Error('Mất mạng. Kiểm tra mạng rồi thử lại.'); }
  const d = await r.json().catch(() => ({}));
  if (r.ok) return d;
  const e = new Error(d.loi || 'Có lỗi, thử lại sau một chút.');
  e.ma = r.status;
  throw e;
};

let henBao;
const bao = c => {
  $('bao').textContent = c;
  $('bao').classList.add('hien');
  clearTimeout(henBao);
  henBao = setTimeout(() => $('bao').classList.remove('hien'), 2400);
};

const nguon = a => a[0] === '/' ? a : '/' + a;
const nhomLoc = { nb: m => !m.an && m.nb, hien: m => !m.an, an: m => m.an };
const ve = () => {
  const dem = l => mau.filter(nhomLoc[l]).length;
  const ten = { nb: 'Nổi bật', hien: 'Đang hiện', an: 'Đã ẩn' };
  [...$('loc').children].forEach(b => {
    b.textContent = `${ten[b.dataset.l]} ${dem(b.dataset.l)}`;
    b.setAttribute('aria-pressed', b.dataset.l === loc);
  });
  const ds = mau.filter(nhomLoc[loc]);
  $('goi').textContent = ds.length ? {
    nb: 'Trang chỉ bày 5 mẫu đứng đầu ở đây. Chạm vào ảnh để sửa.',
    hien: 'Chạm vào ảnh để sửa tên, đưa lên đầu hoặc ẩn đi.',
    an: 'Khách không thấy những mẫu này.'
  }[loc] : { nb: 'Chưa có mẫu nổi bật.', hien: 'Chưa có mẫu nào.', an: 'Chưa ẩn mẫu nào.' }[loc];
  $('luoi').replaceChildren(...ds.map(m => {
    const b = document.createElement('button');
    b.className = m.an ? 'an' : '';
    b.innerHTML = '<span class="anh"><img alt="" loading="lazy"></span><span class="ten"></span><small></small>';
    b.querySelector('img').src = nguon(m.anh);
    b.querySelector('.ten').textContent = m.ten;
    b.querySelector('small').textContent = m.nhom === 'nu' ? 'Đồ nữ' : 'Đồ nam';
    if (m.nb && loc !== 'nb') b.querySelector('.anh').insertAdjacentHTML('beforeend', '<span class="dau">Nổi bật</span>');
    b.onclick = () => moSua(m);
    return b;
  }));
};
$('loc').onclick = e => { const b = e.target.closest('button'); if (b) { loc = b.dataset.l; ve(); } };

const cua = (ten, chu, thu) => {
  $('trong').hidden = true; $('cua').hidden = false; $('vao').hidden = true;
  $('cuaten').textContent = ten; $('cuachu').textContent = chu; $('thulai').hidden = !thu;
};
const hetPhien = () => { if (hop.open) hop.close(); cua('Đăng nhập', ''); $('vaosai').textContent = ''; $('vao').hidden = false; };
const tai = async () => {
  try {
    mau = (await goi('mau')).mau;
    $('cua').hidden = true; $('trong').hidden = false;
    ve();
  } catch (e) { e.ma === 401 ? hetPhien() : cua('Chưa mở được', e.message, true); }
};
$('thulai').onclick = tai;

// ---- Khung thêm và sửa
$('loai').innerHTML = LOAI.map(([m, t]) => `<label><input type="checkbox" name="loai" value="${m}"><span>${t}</span></label>`).join('');
$('sac').innerHTML = MAU.map(([m, t, c]) => `<label><input type="checkbox" name="sac" value="${m}"><span><i style="background:${c}"></i>${t}</span></label>`).join('');
const dien = m => {
  don.ten.value = m.ten || '';
  [...don.nhom].forEach(x => { x.checked = x.value === m.nhom; });
  [...don.loai].forEach(x => { x.checked = (m.loai || '').split(' ').includes(x.value); });
  [...don.sac].forEach(x => { x.checked = (m.sac || '').split(' ').includes(x.value); });
  don.nb.checked = !!m.nb;
  $('sai').textContent = '';
};
const doc = () => ({
  ten: don.ten.value.trim(),
  nhom: [...don.nhom].find(x => x.checked)?.value || '',
  loai: [...don.loai].filter(x => x.checked).map(x => x.value).join(' '),
  sac: [...don.sac].filter(x => x.checked).map(x => x.value).join(' '),
  nb: don.nb.checked
});
const moHop = () => { if (!hop.open) hop.showModal(); hop.scrollTop = 0; };
let henXoa;
const moSua = m => {
  dangSua = m; hang = [];
  don.className = 'sua';
  $('hopten').textContent = 'Sửa mẫu';
  $('xem').src = nguon(m.anh);
  dien(m);
  $('phu').hidden = false;
  $('dau').hidden = !!m.an;
  $('an').textContent = m.an ? 'Hiện lại' : 'Ẩn khỏi trang';
  $('xoa').hidden = !m.an;
  clearTimeout(henXoa); $('xoa').textContent = 'Xoá hẳn'; $('xoa').dataset.chac = '';
  $('luu').textContent = 'Lưu';
  moHop();
};

// Thu nhỏ ngay trên máy: gửi nhanh, và bỏ luôn thông tin nơi chụp kèm trong ảnh
const thuNho = async tep => {
  let a;
  try { a = await createImageBitmap(tep, { imageOrientation: 'from-image' }); }
  catch { throw new Error('Máy không đọc được ảnh này, chọn ảnh khác giúp mình.'); }
  const ve = async (canh, chat) => {
    const t = Math.min(1, canh / Math.max(a.width, a.height));
    const c = document.createElement('canvas');
    c.width = Math.round(a.width * t); c.height = Math.round(a.height * t);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(a, 0, 0, c.width, c.height);
    const xuat = k => new Promise(x => c.toBlob(x, k, chat));
    let b = await xuat('image/webp');
    if (!b || b.type !== 'image/webp') b = await xuat('image/jpeg'); // iPhone không xuất được webp
    return b;
  };
  let b = await ve(1440, .84);
  if (b.size > 900000) b = await ve(1200, .72);
  a.close();
  return b;
};

const anhKe = async () => {
  const tep = hang[0];
  const nho = don.dataset.url; if (nho) URL.revokeObjectURL(nho);
  $('hopten').textContent = tong > 1 ? `Ảnh ${tong - hang.length + 1} / ${tong}` : 'Thêm ảnh mới';
  $('luu').textContent = hang.length > 1 ? 'Đăng, sang ảnh kế' : 'Đăng lên trang';
  $('phu').hidden = true;
  don.className = '';
  const cu = doc();
  dien({ nhom: tong - hang.length ? cu.nhom : '', nb: tong - hang.length ? cu.nb : loc === 'nb' });
  don.dataset.url = $('xem').src = URL.createObjectURL(tep);
  moHop();
};
don.addEventListener('input', () => { $('sai').textContent = ''; });
$('them').onclick = () => $('tep').click();
$('tep').onchange = () => {
  hang = [...$('tep').files]; tong = hang.length; $('tep').value = '';
  if (!tong) return;
  dangSua = null;
  anhKe();
};

const lam = async (nut, viec) => {
  if (ban) return;
  ban = true; $('sai').textContent = '';
  const chu = nut.textContent; nut.disabled = true; nut.textContent = 'Đang làm...';
  try { await viec(); nut.textContent = chu; }
  catch (e) { nut.textContent = chu; if (e.ma === 401) hetPhien(); else $('sai').textContent = e.message; }
  nut.disabled = false; ban = false;
};
const kiem = d => {
  if (!d.ten) { don.ten.focus(); throw new Error('Ghi tên món đã nhé.'); }
  if (!d.nhom) throw new Error('Chọn đồ nữ hoặc đồ nam.');
  if (!d.loai) throw new Error('Chọn loại đồ để khách dễ tìm.');
};
don.onsubmit = e => {
  e.preventDefault();
  lam($('luu'), async () => {
    const d = doc(); kiem(d);
    if (dangSua) {
      await goi('sua', { ...d, id: dangSua.id, an: !!dangSua.an });
      hop.close(); bao('Đã lưu');
      return tai();
    }
    const f = new FormData();
    f.set('ten', d.ten); f.set('nhom', d.nhom); f.set('loai', d.loai); f.set('sac', d.sac); f.set('nb', d.nb ? '1' : '0');
    f.set('anh', await thuNho(hang[0]), 'anh');
    await goi('them', f);
    hang.shift();
    loc = d.nb ? 'nb' : 'hien';
    if (!hang.length) { hop.close(); bao(tong > 1 ? `Đã đăng ${tong} ảnh` : 'Đã đăng lên trang'); }
    await tai();
    if (hang.length) setTimeout(anhKe);
  });
};
$('dau').onclick = () => lam($('dau'), async () => { const d = doc(); kiem(d); await goi('sua', { ...d, id: dangSua.id, an: false, dau: true }); hop.close(); bao('Đã đưa lên đầu'); await tai(); });
$('an').onclick = () => lam($('an'), async () => {
  const an = !dangSua.an;
  await goi('sua', { ten: dangSua.ten, nhom: dangSua.nhom, loai: dangSua.loai, sac: dangSua.sac, nb: !!dangSua.nb, id: dangSua.id, an });
  hop.close(); bao(an ? 'Đã ẩn khỏi trang' : 'Đã hiện lại'); await tai();
});
$('xoa').onclick = () => {
  if (!$('xoa').dataset.chac) {
    $('xoa').dataset.chac = '1'; $('xoa').textContent = 'Chạm lần nữa để xoá';
    henXoa = setTimeout(() => { $('xoa').dataset.chac = ''; $('xoa').textContent = 'Xoá hẳn'; }, 4000);
    return;
  }
  clearTimeout(henXoa);
  lam($('xoa'), async () => { await goi('xoa', { id: dangSua.id }); hop.close(); bao('Đã xoá'); await tai(); });
};
$('ra').onclick = async () => { try { await goi('ra', {}); } catch {} hetPhien(); };
$('dong').onclick = () => { if (!ban) hop.close(); };
hop.addEventListener('cancel', e => { if (ban) e.preventDefault(); });

const fv = $('vao');
$('hienmk').onchange = e => { fv.mk.type = e.target.checked ? 'text' : 'password'; };
fv.onsubmit = async e => {
  e.preventDefault();
  if (ban) return;
  if (!fv.dn.value.trim() || !fv.mk.value) { $('vaosai').textContent = 'Ghi cả tên và mật khẩu nhé.'; return; }
  ban = true; $('vaonut').disabled = true; $('vaosai').textContent = '';
  try {
    const d = await goi('vao', { dn: fv.dn.value, mk: fv.mk.value });
    fv.reset(); fv.mk.type = 'password';
    bao('Chào ' + d.ten);
    await tai();
  } catch (x) { $('vaosai').textContent = x.message; }
  $('vaonut').disabled = false; ban = false;
};
tai();
}
