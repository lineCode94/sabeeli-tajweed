(() => {
  const status = document.getElementById('offline-status');
  const install = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  const tools = document.getElementById('app-tools');
  const smallScreen = matchMedia('(max-width: 767px)');
  const mobileDevice = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function updateMobileOption() { tools.hidden = !mobileDevice && !smallScreen.matches; }
  updateMobileOption();
  smallScreen.addEventListener('change', updateMobileOption);
  let promptEvent;
  let ready = false;
  function updateStatus() {
    status.hidden = ready;
    status.textContent = ready
      ? (navigator.onLine ? 'جاهز للعمل بدون إنترنت. البطاقات والاختبار والخطوط محفوظة على جهازك.' : 'أنت الآن بدون إنترنت. البطاقات والاختبار شغّالين.')
      : 'جاري تجهيز المراجعة بدون إنترنت… انتظر لحظات.';
  }
  function installed() {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }
  if (installed()) install.hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    install.hidden = true;
    help.hidden = true;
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
