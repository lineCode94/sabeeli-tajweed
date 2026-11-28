(() => {
  const status = document.getElementById('offline-status');
  const install = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  let promptEvent;
  let ready = false;
  function updateStatus() {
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
      status.textContent = 'التجهيز أوفلاين لم يكتمل. أعد فتح الصفحة بالإنترنت، أو حمّل نسخة أوفلاين.';
    });
  } else {
    status.textContent = 'يمكنك تحميل نسخة أوفلاين وفتحها مباشرة من جهازك.';
  }
})();
