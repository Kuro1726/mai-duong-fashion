// Link cũ (workers.dev) chuyển sang link mới, giữ nguyên phần sau tên miền
export default {
  fetch(yeuCau) {
    const u = new URL(yeuCau.url);
    return Response.redirect('https://mai-duong-fashion.pages.dev' + u.pathname + u.search, 302);
  }
};
