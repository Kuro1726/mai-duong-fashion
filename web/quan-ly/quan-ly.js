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
const MAU_MAP = new Map(MAU.map(([ma, ten, nen]) => [ma, { ten, nen }]));
const don = $('don'), hop = $('hop');
let mau = [], loc = 'nb', locNhom = '', tuKhoa = '';
let dangSua = null, hang = [], lo = [], tong = 0, ban = false;

const boDau = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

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

const taoDauTich = () => {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '3');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', 'M5 12.5l4.5 4.5L19 7.5');
  s.append(p);
  return s;
};

const nguon = a => a[0] === '/' ? a : '/' + a;
const nhomLoc = { nb: m => !m.an && m.nb, hien: m => !m.an, an: m => m.an };

const khopTim = m => {
  if (locNhom && m.nhom !== locNhom) return false;
  const q = tuKhoa.trim();
  if (!q) return true;
  return boDau(m.ten).includes(boDau(q));
};

// Xếp y như khách thấy: ở phần Chọn mẫu, mẫu nổi bật nằm cuối vì đã bày phía trên
const theoTrang = l => {
  const d = mau.filter(nhomLoc[l]);
  return l === 'hien' ? [...d.filter(m => !m.nb), ...d.filter(m => m.nb)] : d;
};
// Những mẫu được đổi chỗ với nhau trong mục đang mở
const nhomXep = () => loc === 'nb' ? mau.filter(nhomLoc.nb) : loc === 'hien' ? mau.filter(m => !m.an && !m.nb && (!locNhom || m.nhom === locNhom)) : [];

const ve = () => {
  const nbDs = mau.filter(nhomLoc.nb);
  const nbViTri = new Map(nbDs.map((m, i) => [m, i]));
  const dem = l => mau.filter(nhomLoc[l]).length;
  const ten = { nb: 'Nổi bật', hien: 'Đang hiện', an: 'Đã ẩn' };

  [...$('loc').children].forEach(b => {
    const l = b.dataset.l;
    const t = document.createElement('span');
    t.textContent = ten[l];
    const s = document.createElement('span');
    s.className = 'tl-so';
    s.textContent = String(dem(l));
    b.replaceChildren(t, document.createTextNode(' '), s);
    b.setAttribute('aria-pressed', String(l === loc));
  });

  const dsMuc = theoTrang(loc);
  const demNhom = {
    '': dsMuc.length,
    nu: dsMuc.filter(m => m.nhom === 'nu').length,
    nam: dsMuc.filter(m => m.nhom === 'nam').length
  };
  const tenNhom = { '': 'Tất cả', nu: 'Đồ nữ', nam: 'Đồ nam' };
  [...$('locnhom').children].forEach(b => {
    const n = b.dataset.n;
    b.textContent = `${tenNhom[n]} ${demNhom[n]}`;
    b.setAttribute('aria-pressed', String(n === locNhom));
  });
  $('xoatim').hidden = !tuKhoa;

  const ds = dsMuc.filter(khopTim);
  const dangLocPhu = !!(dsMuc.length && (locNhom || tuKhoa.trim()));
  $('thanhtim').hidden = !dsMuc.length;
  $('goi').hidden = !ds.length;
  $('xepnut').hidden = !!tuKhoa.trim() || !ds.length || nhomXep().length < 2;
  const ngoaiTop = Math.max(0, nbDs.length - 5);

  if (ds.length) {
    if (loc === 'nb') {
      $('goi').textContent = ngoaiTop
        ? `Trang chính chỉ bày 5 mẫu đầu. Có ${ngoaiTop} mẫu nằm ngoài, chạm ảnh để sửa hoặc đưa lên đầu.`
        : 'Trang chính chỉ bày 5 mẫu đứng đầu ở đây. Chạm vào ảnh để sửa.';
    } else if (loc === 'hien') {
      $('goi').textContent = dangLocPhu
        ? `Đang hiện ${ds.length} / ${dsMuc.length} mẫu. Chạm vào ảnh để sửa.`
        : dsMuc.some(m => m.nb) ? 'Thứ tự như khách thấy, mẫu nổi bật nằm cuối.' : 'Thứ tự như khách thấy. Chạm ảnh để sửa.';
    } else {
      $('goi').textContent = dangLocPhu
        ? `Đang hiện ${ds.length} / ${dsMuc.length} mẫu đã ẩn. Chạm vào ảnh để hiện lại hoặc xoá.`
        : 'Khách không thấy những mẫu này. Chạm vào ảnh để hiện lại hoặc xoá hẳn.';
    }
  }

  $('luoi').replaceChildren(...ds.map(m => {
    const b = document.createElement('button');
    b.type = 'button';
    const vtNb = loc === 'nb' ? nbViTri.get(m) : -1;
    const laNgoai = loc === 'nb' && vtNb >= 5;
    if (m.an) b.className = 'an';
    else if (laNgoai) b.className = 'ngoai-top';

    const anh = document.createElement('span');
    anh.className = 'anh';
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = nguon(m.anh);
    anh.append(img);

    if (loc === 'nb') {
      const dau = document.createElement('span');
      dau.className = laNgoai ? 'dau ngoai' : 'dau top5';
      dau.textContent = laNgoai ? 'Ngoài 5 mẫu' : `${vtNb + 1} / 5`;
      anh.append(dau);
    } else if (m.nb && loc === 'hien') {
      const dau = document.createElement('span');
      dau.className = 'dau';
      dau.textContent = 'Nổi bật';
      anh.append(dau);
    } else if (m.an) {
      const dau = document.createElement('span');
      dau.className = 'dau an-nhan';
      dau.textContent = 'Đã ẩn';
      anh.append(dau);
    }

    const thongTin = document.createElement('span');
    thongTin.className = 'thong-tin';

    const tenEl = document.createElement('span');
    tenEl.className = 'ten';
    tenEl.textContent = m.ten;

    const chan = document.createElement('span');
    chan.className = 'chan-the';

    const nhomEl = document.createElement('small');
    nhomEl.textContent = m.nhom === 'nu' ? 'Đồ nữ' : 'Đồ nam';
    chan.append(nhomEl);

    const dsMau = (m.sac || '').split(' ').map(ma => MAU_MAP.get(ma)).filter(Boolean);
    if (dsMau.length) {
      const cham = document.createElement('span');
      cham.className = 'cham-mau';
      cham.setAttribute('aria-label', 'Màu: ' + dsMau.map(x => x.ten).join(', '));
      dsMau.slice(0, 4).forEach(x => {
        const i = document.createElement('i');
        i.style.background = x.nen;
        i.title = x.ten;
        cham.append(i);
      });
      if (dsMau.length > 4) {
        const them = document.createElement('em');
        them.textContent = '+' + (dsMau.length - 4);
        cham.append(them);
      }
      chan.append(cham);
    }

    thongTin.append(tenEl, chan);
    b.append(anh, thongTin);
    b.onclick = () => moSua(m);
    return b;
  }));

  const trongDs = $('trong-ds');
  const trongNut = $('trong-nut');
  if (!ds.length) {
    trongDs.hidden = false;
    if (dangLocPhu) {
      $('trong-ten').textContent = 'Không thấy mẫu nào khớp';
      $('trong-chu').textContent = 'Thử xoá chữ tìm kiếm hoặc chọn lại Tất cả để xem đủ các mẫu.';
      trongNut.textContent = 'Xem tất cả';
      trongNut.hidden = false;
      trongNut.onclick = () => { locNhom = ''; tuKhoa = ''; $('tim').value = ''; ve(); };
    } else if (loc === 'an') {
      $('trong-ten').textContent = 'Chưa ẩn mẫu nào';
      $('trong-chu').textContent = 'Món nào hết hàng thì mở ảnh ở mục Đang hiện rồi bấm Ẩn khỏi trang, mẫu sẽ cất gọn vào đây.';
      trongNut.textContent = 'Xem mẫu đang hiện';
      trongNut.hidden = false;
      trongNut.onclick = () => { loc = 'hien'; ve(); };
    } else if (loc === 'nb') {
      $('trong-ten').textContent = 'Chưa có mẫu nổi bật';
      $('trong-chu').textContent = 'Trang chính bày 5 mẫu đầu ở mục này. Mở một mẫu đang hiện để bật Nổi bật, hoặc thêm ảnh mới.';
      trongNut.textContent = 'Xem mẫu đang hiện';
      trongNut.hidden = false;
      trongNut.onclick = () => { loc = 'hien'; ve(); };
    } else {
      $('trong-ten').textContent = 'Chưa có mẫu nào';
      $('trong-chu').textContent = 'Bấm nút Thêm ảnh mới bên dưới để chụp và đăng mẫu đầu tiên lên trang.';
      trongNut.hidden = true;
      trongNut.onclick = null;
    }
  } else {
    trongDs.hidden = true;
  }
};

// ---- Sắp xếp: kéo ảnh, hoặc chạm chọn rồi bấm nút
let xep = null, xepGoc = '', chonXep = null, keo = null, vuaKeo = false, henHuy;
const doiXep = () => !!xep && xep.map(x => x.m.id).join() !== xepGoc;
const veXep = () => {
  xep.forEach((x, i) => {
    x.o.style.order = i;
    x.dau.textContent = String(i + 1);
    const ngoai = loc === 'nb' && i >= 5;
    x.dau.className = 'dau' + (ngoai ? ' ngoai' : '');
    x.o.classList.toggle('ngoai-top', ngoai);
    x.o.classList.toggle('chon-xep', x === chonXep);
    x.o.setAttribute('aria-pressed', String(x === chonXep));
    x.o.setAttribute('aria-label', `${x.m.ten}, vị trí ${i + 1} trên ${xep.length}`);
  });
  const i = xep.indexOf(chonXep);
  $('xepdi').hidden = i < 0;
  [...$('xepdi').children].forEach(b => {
    b.disabled = i < 0 || (/dau|truoc/.test(b.dataset.d) ? i === 0 : i === xep.length - 1);
  });
  $('xepluu').disabled = !doiXep();
  clearTimeout(henHuy); $('xephuy').textContent = 'Huỷ'; $('xephuy').dataset.chac = '';
};
// Đổi chỗ có trượt nhẹ cho dễ nhìn theo
const doiCho = (x, den) => {
  const tu = xep.indexOf(x);
  if (den < 0 || den >= xep.length || den === tu) return;
  const cu = xep.map(y => [y.o, y.o.offsetLeft, y.o.offsetTop]);
  xep.splice(tu, 1); xep.splice(den, 0, x);
  veXep();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  cu.forEach(([o, l, t]) => {
    const dx = l - o.offsetLeft, dy = t - o.offsetTop;
    if (dx || dy) o.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
  });
};
const cheDoXep = bat => {
  document.body.classList.toggle('xep', bat);
  $('luoi').classList.toggle('dang-xep', bat);
  ['loc', 'them', 'ra'].forEach(i => { $(i).hidden = bat; });
  $('xepdau').hidden = $('xepthanh').hidden = !bat;
};
const vaoXep = () => {
  const ds = nhomXep();
  xep = ds.map(m => {
    const o = document.createElement('button');
    o.type = 'button';
    const anh = document.createElement('span'); anh.className = 'anh';
    const img = document.createElement('img'); img.alt = ''; img.draggable = false; img.src = nguon(m.anh);
    const dau = document.createElement('span');
    const tt = document.createElement('span'); tt.className = 'thong-tin';
    const ten = document.createElement('span'); ten.className = 'ten'; ten.textContent = m.ten;
    anh.append(img, dau); tt.append(ten); o.append(anh, tt);
    return { m, o, dau };
  });
  xepGoc = ds.map(m => m.id).join();
  chonXep = null;
  $('xepten').textContent = loc === 'nb' ? 'Sắp xếp mẫu nổi bật' : locNhom ? `Sắp xếp ${locNhom === 'nu' ? 'đồ nữ' : 'đồ nam'}` : 'Sắp xếp mẫu';
  $('xepchu').textContent = 'Giữ ảnh rồi kéo tới chỗ mới. Hoặc chạm một ảnh rồi bấm nút bên dưới.' + (loc === 'nb' ? ' Khách thấy 5 mẫu đầu.' : ' Mẫu nổi bật thì sắp ở mục Nổi bật.');
  $('luoi').replaceChildren(...xep.map(x => x.o));
  $('thanhtim').hidden = $('goi').hidden = $('xepnut').hidden = $('trong-ds').hidden = true;
  cheDoXep(true);
  veXep();
  scrollTo(0, 0);
};
const thoiXep = () => { if (keo) thaKeo(); xep = null; chonXep = null; cheDoXep(false); };

const theoTay = () => {
  if (!keo?.bong) return;
  keo.bong.style.transform = `translate(${keo.x - keo.lx}px,${keo.y - keo.ly}px) scale(1.05)`;
  const k = $('luoi').getBoundingClientRect(), x = keo.x - k.left, y = keo.y - k.top;
  const den = xep.findIndex(({ o }) => x >= o.offsetLeft && x <= o.offsetLeft + o.offsetWidth && y >= o.offsetTop && y <= o.offsetTop + o.offsetHeight);
  if (den >= 0) doiCho(keo.muc, den);
};
const cuonTheo = () => {
  if (!keo?.bong) return;
  const tren = 120 - keo.y, duoi = keo.y - (innerHeight - 170);
  const v = tren > 0 ? -Math.min(14, 3 + tren / 6) : duoi > 0 ? Math.min(14, 3 + duoi / 6) : 0;
  if (v) { scrollBy(0, v); theoTay(); }
  requestAnimationFrame(cuonTheo);
};
const nhacLen = () => {
  const r = keo.muc.o.getBoundingClientRect(), b = document.createElement('div');
  b.className = 'bong';
  b.style.width = r.width + 'px'; b.style.height = r.height + 'px';
  const img = document.createElement('img'); img.alt = ''; img.src = nguon(keo.muc.m.anh);
  b.append(img); document.body.append(b);
  keo.lx = keo.x - r.left; keo.ly = keo.y - r.top; keo.bong = b;
  chonXep = keo.muc; veXep();
  keo.muc.o.classList.add('dang-keo');
  document.body.classList.add('keo');
  navigator.vibrate?.(12);
  theoTay();
  requestAnimationFrame(cuonTheo);
};
const thaKeo = () => {
  if (!keo) return;
  clearTimeout(keo.hen);
  if (keo.bong) {
    keo.bong.remove(); keo.muc.o.classList.remove('dang-keo'); document.body.classList.remove('keo');
    vuaKeo = true; setTimeout(() => { vuaKeo = false; }, 60);
  }
  keo = null;
};
$('luoi').addEventListener('pointerdown', e => {
  if (!xep || ban || keo || !e.isPrimary || e.button) return;
  const o = e.target.closest('#luoi>button'), muc = xep.find(x => x.o === o);
  if (!muc) return;
  keo = { muc, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, chuot: e.pointerType === 'mouse' };
  // ngón tay phải giữ một nhịp mới nhấc ảnh, để vuốt vẫn cuộn trang được
  if (!keo.chuot) keo.hen = setTimeout(nhacLen, 220);
});
addEventListener('pointermove', e => {
  if (!keo || e.pointerId !== keo.id) return;
  keo.x = e.clientX; keo.y = e.clientY;
  if (keo.bong) return theoTay();
  if (Math.hypot(keo.x - keo.x0, keo.y - keo.y0) > 8) keo.chuot ? nhacLen() : thaKeo();
});
['pointerup', 'pointercancel'].forEach(k => addEventListener(k, e => { if (keo && e.pointerId === keo.id) thaKeo(); }));
$('luoi').addEventListener('touchmove', e => { if (keo?.bong) e.preventDefault(); }, { passive: false });
$('luoi').addEventListener('contextmenu', e => { if (xep) e.preventDefault(); });
$('luoi').addEventListener('click', e => {
  if (!xep || vuaKeo) return;
  const o = e.target.closest('#luoi>button'), x = xep.find(y => y.o === o);
  if (x) { chonXep = chonXep === x ? null : x; veXep(); }
});
$('xepnut').onclick = vaoXep;
$('xepdi').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !chonXep || ban) return;
  const i = xep.indexOf(chonXep);
  doiCho(chonXep, { dau: 0, truoc: i - 1, sau: i + 1, cuoi: xep.length - 1 }[b.dataset.d]);
  chonXep.o.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
};
$('xephuy').onclick = () => {
  if (ban) return;
  if (doiXep() && !$('xephuy').dataset.chac) {
    $('xephuy').dataset.chac = '1'; $('xephuy').textContent = 'Bỏ thay đổi?';
    henHuy = setTimeout(() => { $('xephuy').dataset.chac = ''; $('xephuy').textContent = 'Huỷ'; }, 4000);
    return;
  }
  thoiXep(); ve(); scrollTo(0, 0);
};
$('xepluu').onclick = async () => {
  if (ban || !doiXep()) return;
  thaKeo();
  ban = true; $('xepluu').disabled = true; $('xepluu').textContent = 'Đang lưu...';
  try {
    await goi('xep', { ids: xep.map(x => x.m.id) });
    thoiXep(); await tai(); scrollTo(0, 0); bao('Đã lưu thứ tự');
  } catch (e) {
    if (e.ma === 401) hetPhien(); else { bao(e.message); $('xepluu').disabled = false; }
  }
  $('xepluu').textContent = 'Lưu thứ tự'; ban = false;
};
addEventListener('beforeunload', e => { if (doiXep()) e.preventDefault(); });

$('loc').onclick = e => { const b = e.target.closest('button'); if (b) { loc = b.dataset.l; ve(); } };
$('locnhom').onclick = e => { const b = e.target.closest('button'); if (b) { locNhom = b.dataset.n; ve(); } };
$('tim').addEventListener('input', e => { tuKhoa = e.target.value; ve(); });
$('xoatim').onclick = () => { tuKhoa = ''; $('tim').value = ''; ve(); $('tim').focus(); };

const cua = (ten, chu, thu) => {
  $('dang-tai').hidden = true;
  $('trong').hidden = true; $('cua').hidden = false; $('vao').hidden = true;
  $('cuaten').textContent = ten; $('cuachu').textContent = chu; $('thulai').hidden = !thu;
};
const hetPhien = () => { if (hop.open) hop.close(); if (xep) thoiXep(); cua('Đăng nhập', ''); $('vaosai').textContent = ''; $('vao').hidden = false; };
const tai = async () => {
  try {
    mau = (await goi('mau')).mau;
    $('dang-tai').hidden = true;
    $('cua').hidden = true; $('trong').hidden = false;
    ve();
  } catch (e) { e.ma === 401 ? hetPhien() : cua('Chưa mở được', e.message, true); }
};
$('thulai').onclick = () => { $('cua').hidden = true; $('dang-tai').hidden = false; tai(); };

// ---- Khung thêm và sửa
LOAI.forEach(([ma, ten]) => {
  const l = document.createElement('label');
  const inp = document.createElement('input');
  inp.type = 'checkbox'; inp.name = 'loai'; inp.value = ma;
  const sp = document.createElement('span');
  sp.textContent = ten;
  l.append(inp, sp);
  $('loai').append(l);
});
MAU.forEach(([ma, ten, nen]) => {
  const l = document.createElement('label');
  const inp = document.createElement('input');
  inp.type = 'checkbox'; inp.name = 'sac'; inp.value = ma;
  const sp = document.createElement('span');
  const i = document.createElement('i');
  i.style.background = nen;
  sp.append(i, document.createTextNode(ten));
  l.append(inp, sp);
  $('sac').append(l);
});

const capNhatSacChon = () => {
  const daChon = [...don.sac].filter(x => x.checked).map(x => MAU_MAP.get(x.value)?.ten).filter(Boolean);
  const el = $('sacchon');
  if (daChon.length) {
    el.textContent = `· ${daChon.join(', ')}`;
    el.className = 'co-mau';
  } else {
    el.textContent = '(món có mấy màu thì chọn cả)';
    el.className = '';
  }
};

const dien = m => {
  don.ten.value = m.ten || '';
  [...don.nhom].forEach(x => { x.checked = x.value === m.nhom; });
  [...don.loai].forEach(x => { x.checked = (m.loai || '').split(' ').includes(x.value); });
  [...don.sac].forEach(x => { x.checked = (m.sac || '').split(' ').includes(x.value); });
  don.nb.checked = !!m.nb;
  capNhatSacChon();
  $('sai').textContent = '';
};
const doc = () => ({
  ten: don.ten.value.trim(),
  nhom: [...don.nhom].find(x => x.checked)?.value || '',
  loai: [...don.loai].filter(x => x.checked).map(x => x.value).join(' '),
  sac: [...don.sac].filter(x => x.checked).map(x => x.value).join(' '),
  nb: don.nb.checked
});
const moHop = () => {
  if (!hop.open) hop.showModal();
  hop.scrollTop = 0;
  $('than-hop').scrollTop = 0;
  $('cot-dien').scrollTop = 0;
};

const donLo = () => {
  lo.forEach(x => URL.revokeObjectURL(x.url));
  lo = [];
  hang = [];
  tong = 0;
  $('hanganh').hidden = true;
  $('tientrinh').hidden = true;
  $('daianh').replaceChildren();
};

const veHangAnh = () => {
  if (tong <= 1 || !lo.length) {
    $('hanganh').hidden = true;
    $('tientrinh').hidden = true;
    return;
  }
  const daXong = tong - hang.length;
  $('hanganh').hidden = false;
  $('tientrinh').hidden = false;
  $('tientrinh').textContent = daXong
    ? `Đã xong ${daXong} · Còn ${hang.length} ảnh`
    : `Còn ${hang.length} ảnh cần điền`;
  $('thanhtien').style.width = `${Math.round((daXong / tong) * 100)}%`;

  let oDang = null;
  $('daianh').replaceChildren(...lo.map((item, idx) => {
    const o = document.createElement('div');
    const trang = item.xong ? 'xong' : (idx === daXong ? 'dang' : 'cho');
    o.className = 'o-anh ' + trang;
    o.setAttribute('aria-label', `Ảnh ${idx + 1}: ${trang === 'xong' ? 'đã xong' : trang === 'dang' ? 'đang điền' : 'chờ đăng'}`);

    const img = document.createElement('img');
    img.src = item.url;
    img.alt = '';

    const dau = document.createElement('span');
    dau.className = 'dau-o';
    if (trang === 'xong') {
      dau.append(taoDauTich());
    } else if (trang === 'dang') {
      const so = document.createElement('span');
      so.textContent = String(idx + 1);
      dau.append(so);
      oDang = o;
    } else {
      dau.textContent = String(idx + 1);
    }

    o.append(img, dau);
    return o;
  }));
  if (oDang) oDang.scrollIntoView({ inline: 'center', block: 'nearest' });
};

let henXoa;
const moSua = m => {
  donLo();
  dangSua = m;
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
  const veAnh = async (canh, chat) => {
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
  let b = await veAnh(1440, .84);
  if (b.size > 900000) b = await veAnh(1200, .72);
  a.close();
  return b;
};

const anhKe = async () => {
  const daXong = tong - hang.length;
  const item = lo[daXong];
  if (!item) return;
  $('hopten').textContent = tong > 1 ? `Ảnh ${daXong + 1} / ${tong}` : 'Thêm ảnh mới';
  $('luu').textContent = hang.length > 1 ? 'Đăng, sang ảnh kế' : 'Đăng lên trang';
  $('phu').hidden = true;
  don.className = '';
  const cu = doc();
  dien({ nhom: daXong ? cu.nhom : '', nb: daXong ? cu.nb : loc === 'nb' });
  $('xem').src = item.url;
  veHangAnh();
  moHop();
};

don.addEventListener('input', () => { $('sai').textContent = ''; capNhatSacChon(); });
don.addEventListener('change', () => { $('sai').textContent = ''; capNhatSacChon(); });
$('them').onclick = () => $('tep').click();
$('tep').onchange = () => {
  const tepChon = [...$('tep').files]; $('tep').value = '';
  if (!tepChon.length) return;
  donLo();
  hang = tepChon;
  tong = hang.length;
  lo = hang.map(tep => ({ tep, url: URL.createObjectURL(tep), xong: false }));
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
    const daXong = tong - hang.length;
    if (lo[daXong]) lo[daXong].xong = true;
    hang.shift();
    loc = d.nb ? 'nb' : 'hien';
    locNhom = ''; tuKhoa = ''; $('tim').value = '';
    const tongVuaDang = tong;
    if (!hang.length) { hop.close(); bao(tongVuaDang > 1 ? `Đã đăng ${tongVuaDang} ảnh` : 'Đã đăng lên trang'); }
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
hop.addEventListener('close', () => { clearTimeout(henXoa); donLo(); });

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
