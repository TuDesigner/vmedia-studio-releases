// The Windows button always gives the newest published version: GitHub is asked once when the page opens. If it doesn't answer, the
// address in the page is kept; that version updates itself inside the app. The macOS (beta) button has no address until some release
// holds a zip with "macos" in its name. Put that one in a pre-release: the Windows app takes the first zip of the latest release.
const $ = (id) => document.getElementById(id);
const windows = /Windows/i.test(navigator.userAgent);
const mac = /Macintosh/i.test(navigator.userAgent);
const size = (zip) => `${(zip.size / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`;
const isMac = (a) => /\.zip$/i.test(a.name) && /macos/i.test(a.name);

fetch('https://api.github.com/repos/TuDesigner/vmedia-studio-releases/releases?per_page=30', { headers: { Accept: 'application/vnd.github+json' } })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((all) => {
    const forMac = all.flatMap((r) => r.assets).find(isMac);
    if (forMac) {
      $('mac').href = forMac.browser_download_url;
      $('mac').removeAttribute('role');
      $('mac').removeAttribute('aria-disabled');
      $('maclabel').textContent = 'Tải về cho macOS';
      $('macnote').textContent = `Bản macOS (${size(forMac)}) là bản thử nghiệm (beta), có thể còn\u00a0lỗi.`;
      if (mac) $('meta').hidden = true;
    }
    const r = all.find((x) => !x.prerelease && !x.draft);
    const zip = r?.assets.find((a) => /\.zip$/i.test(a.name) && !isMac(a));
    if (!zip) return;
    $('get').href = zip.browser_download_url;
    const ver = $('ver'); // gone once the button was pressed
    if (ver) ver.textContent = `Phiên bản ${r.tag_name.replace(/^v/, '')} · ${size(zip)}`;
  })
  .catch(() => {});

if (!windows) $('meta').textContent = 'Hiện Vmedia Studio chỉ chạy trên Windows. Hãy mở trang này trên máy tính Windows để tải\u00a0và\u00a0cài.';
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
