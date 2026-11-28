(() => {
  const status = document.getElementById('offline-status');
  const install = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const tools = document.getElementById('app-tools');
  const smallScreen = matchMedia('(max-width: 767px)');
  const mobileDevice = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)');
  let installedHere = false;
  let dismissed = false;
  try {
    installedHere = localStorage.getItem('sabeeli-installed') === 'yes';
    dismissed = sessionStorage.getItem('sabeeli-install-dismissed') === 'yes';
  } catch {}
  function installed() { return standalone.matches || navigator.standalone === true; }
  function updateMobileOption() {
    const visible = (mobileDevice || smallScreen.matches) && !installedHere && !installed() && !dismissed;
    tools.hidden = !visible;
    document.body.classList.toggle('install-banner-visible', visible);
  }
  function rememberInstallation() {
    installedHere = true;
    try { localStorage.setItem('sabeeli-installed', 'yes'); } catch {}
    help.hidden = true;
    updateMobileOption();
  }
  if (installed()) rememberInstallation();
  updateMobileOption();
  smallScreen.addEventListener('change', updateMobileOption);
  standalone.addEventListener('change', () => {
    if (installed()) rememberInstallation(); else updateMobileOption();
  });
  window.addEventListener('pageshow', () => {
    try { installedHere = localStorage.getItem('sabeeli-installed') === 'yes' || installedHere; } catch {}
    if (installed()) rememberInstallation(); else updateMobileOption();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'sabeeli-installed' && event.newValue === 'yes') rememberInstallation();
  });
  document.getElementById('dismiss-install').addEventListener('click', () => {
    dismissed = true;
    try { sessionStorage.setItem('sabeeli-install-dismissed', 'yes'); } catch {}
    updateMobileOption();
  });
  let promptEvent;
  let ready = false;
  function updateStatus() {
    status.hidden = ready;
    status.textContent = ready
      ? (navigator.onLine ? 'جاهز للعمل بدون إنترنت. البطاقات والاختبار والخطوط محفوظة على جهازك.' : 'أنت الآن بدون إنترنت. البطاقات والاختبار شغّالين.')
      : 'جاري التجهيز أوفلاين…';
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    if (!installed()) {
      installedHere = false;
      try { localStorage.removeItem('sabeeli-installed'); } catch {}
      updateMobileOption();
    }
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    rememberInstallation();
  });
  install.addEventListener('click', async () => {
    if (!promptEvent) { help.hidden = !help.hidden; return; }
    const event = promptEvent;
    promptEvent = null;
    try { await event.prompt(); await event.userChoice; }
    catch { help.hidden = false; }
  });
  for (const event of ['online','offline']) window.addEventListener(event, updateStatus);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    updateStatus();
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      ready = true;
      updateStatus();
    }).catch(() => {
      status.hidden = false;
      status.textContent = 'افتحه بالنت مرة لتجهيزه أوفلاين.';
    });
  } else {
    status.hidden = false;
    status.textContent = 'استخدم متصفحًا حديثًا للتشغيل أوفلاين.';
  }
})();
