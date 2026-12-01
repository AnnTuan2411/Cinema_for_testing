/* Frame guard: lớp dự phòng cho trình duyệt cũ. Lớp chính là header X-Frame-Options + CSP frame-ancestors. */
(function () {
  var guard = document.getElementById('frame-guard');
  if (window.top === window.self) {
    if (guard && guard.parentNode) guard.parentNode.removeChild(guard);
    return;
  }
  try {
    window.top.location = window.self.location;
  } catch (e) {
    /* bị chặn: trang vẫn ẩn */
  }
})();
