// Chạy thử trên máy: node chay.mjs rồi mở http://localhost:5190
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const goc=path.join(path.dirname(fileURLToPath(import.meta.url)),'web');
const loai={'.html':'text/html; charset=utf-8','.webp':'image/webp'};
http.createServer((q,r)=>{const t=path.join(goc,path.normalize('/'+(decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html')));
fs.readFile(t,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':loai[path.extname(t)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d||'')})}).listen(5190,'127.0.0.1');
