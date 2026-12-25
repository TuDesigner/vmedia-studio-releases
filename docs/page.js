// The button always gives the newest published version: GitHub is asked once when the page opens. If it doesn't answer, the address
// in the page is kept; that version updates itself inside the app.
const $ = (id) => document.getElementById(id);
const windows = /Windows/i.test(navigator.userAgent);

fetch('https://api.github.com/repos/TuDesigner/vmedia-studio-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((r) => {
    const zip = r.assets.find((a) => /\.zip$/i.test(a.name));
    if (!zip) return;
    $('get').href = zip.browser_download_url;
    const mb = (zip.size / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    const ver = $('ver'); // gone once the button was pressed
    if (ver) ver.textContent = `Phiên bản ${r.tag_name.replace(/^v/, '')} · ${mb} MB`;
  })
  .catch(() => {});

if (!windows) $('meta').textContent = 'Vmedia Studio chỉ chạy trên Windows. Hãy mở trang này trên máy tính Windows để tải\u00a0và\u00a0cài.';
$('get').addEventListener('click', () => {
  if (windows) $('meta').textContent = 'Đang tải về. Tiếp theo, cài đặt theo hướng dẫn\u00a0bên\u00a0dưới.';
});

let back = 0;
$('say').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('Cài ứng dụng này giúp tôi'); } catch { return; }
  $('said').textContent = 'Đã\u00a0chép';
  clearTimeout(back);
  back = setTimeout(() => { $('said').textContent = 'Sao\u00a0chép'; }, 2000);
});

const seen = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
for (const el of document.querySelectorAll('[data-reveal]')) seen.observe(el);
