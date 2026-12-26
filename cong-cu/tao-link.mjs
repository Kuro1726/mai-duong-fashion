// Tạo link riêng cho một người: node cong-cu/tao-link.mjs "Anh" --that
// Bỏ --that thì chỉ tạo cho bản chạy thử trên máy. Thu lại link: thêm --bo
// Link chỉ hiện một lần. Kho chỉ giữ dấu vân của mã, không giữ mã
import { randomBytes, createHash } from 'node:crypto';
import { writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
process.chdir(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const [ten, ...co] = process.argv.slice(2);
if (!ten || !/^[\p{L}\p{N} ]{1,30}$/u.test(ten)) { console.log('Cách dùng: node cong-cu/tao-link.mjs "Tên người" --that'); process.exit(1); }
const that = co.includes('--that');
const k = randomBytes(32).toString('base64url');
const lenh = co.includes('--bo')
  ? `DELETE FROM nguoi WHERE ten = '${ten}';`
  : `INSERT INTO nguoi (ma, ten) VALUES ('${createHash('sha256').update(k).digest('hex')}', '${ten}');`;
mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/lenh.sql', lenh);
// dùng wrangler đã cài ở project khác nếu có, khỏi tải lại
const san = '../../game/code-game/ben-nhau/node_modules/wrangler/bin/wrangler.js';
const chay = existsSync(san) ? `node "${san}"` : 'npx wrangler';
process.env.WRANGLER_HIDE_BANNER = 'true';
try { execSync(`${chay} d1 execute SO --file .wrangler/lenh.sql -y ${that ? '--remote' : '--local'}`, { stdio: ['ignore', 'ignore', 'inherit'] }); }
finally { rmSync('.wrangler/lenh.sql'); }
console.log(co.includes('--bo') ? `Đã thu lại mọi link của ${ten}.`
  : `Link riêng của ${ten}, chỉ gửi cho đúng người đó:\n${that ? 'https://mai-duong-fashion.pages.dev' : 'http://localhost:8788'}/quan-ly/#${k}`);
