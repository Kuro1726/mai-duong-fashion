// Tạo mật khẩu cho một người: node cong-cu/tao-mat-khau.mjs "Anh" --that
// Người đó đã có mật khẩu thì mật khẩu cũ hết dùng và mọi máy phải đăng nhập lại (dùng khi quên, lộ, mất điện thoại).
// Bỏ --that thì chỉ làm cho bản chạy thử trên máy. Xoá hẳn tài khoản: thêm --bo
// Mật khẩu chỉ hiện một lần. Kho chỉ giữ dấu vân nên không ai đọc lại được
import { randomInt, randomBytes, pbkdf2Sync } from 'node:crypto';
import { writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const [ten, ...co] = process.argv.slice(2);
if (!ten || !/^[\p{L}\p{N} ]{1,30}$/u.test(ten)) { console.log('Cách dùng: node cong-cu/tao-mat-khau.mjs "Tên người" --that'); process.exit(1); }
const that = co.includes('--that');
const dn = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
if (!dn) { console.log('Tên cần có chữ cái.'); process.exit(1); }
const chu = 'abcdefghjkmnpqrstuvwxyz23456789'; // bỏ i, l, o, 0, 1 cho khỏi nhìn lầm
const mk = Array.from({ length: 12 }, () => chu[randomInt(chu.length)]).join('');
const muoi = randomBytes(16).toString('hex');
const bam = pbkdf2Sync(mk, muoi, 10000, 32, 'sha256').toString('hex');
const lenh = `DELETE FROM phien WHERE dn = '${dn}'; DELETE FROM tai_khoan WHERE dn = '${dn}';`
  + (co.includes('--bo') ? '' : ` INSERT INTO tai_khoan (dn, ten, muoi, bam) VALUES ('${dn}', '${ten}', '${muoi}', '${bam}');`);
// dùng wrangler đã cài ở project khác nếu có, khỏi tải lại
const san = '../../game/code-game/ben-nhau/node_modules/wrangler/bin/wrangler.js';
const chay = existsSync(san) ? `node "${san}"` : 'npx wrangler';
mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/lenh.sql', lenh);
try {
  execSync(`${chay} d1 execute SO --file .wrangler/lenh.sql -y ${that ? '--remote' : '--local'}`, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
} catch (e) {
  console.log('Chưa làm được, mật khẩu cũ (nếu có) vẫn như trước.\n' + (e.stderr || e.message)); process.exit(1);
} finally { rmSync('.wrangler/lenh.sql', { force: true }); }
console.log(co.includes('--bo') ? `Đã xoá tài khoản ${ten}.` : `
Trang:          ${that ? 'https://mai-duong-fashion.pages.dev' : 'http://localhost:8788'}/quan-ly
Tên đăng nhập:  ${dn}
Mật khẩu:       ${mk.match(/.{4}/g).join('-')}

Chỉ hiện một lần này. Gửi riêng cho ${ten}.`);
