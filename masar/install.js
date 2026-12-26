'use strict';
(() => {
  const banner = document.getElementById('app-install-banner');
  const button = document.getElementById('app-install');
  const help = document.getElementById('app-install-help');
  const steps = document.getElementById('app-install-steps');
  const iosGuide = document.getElementById('app-install-ios');
  const standalone = window.matchMedia('(display-mode: standalone)');
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pending = null;
  let installed = false;
  let asking = false;

  const isInstalled = () => installed || standalone.matches || navigator.standalone === true;
  const refresh = () => { banner.hidden = isInstalled(); };
  const emit = (name, detail) => typeof CustomEvent === 'function' && window.dispatchEvent
    ? window.dispatchEvent(new CustomEvent(name, {detail, cancelable:true})) : true;
  function openIOS() {
    if (iosGuide && !iosGuide.open) {iosGuide.scrollTop=0;iosGuide.showModal();}
  }
  const showHelp = () => {
    const instructions = ios
      ? 'افتح الرابط في Safari، ثم اختر مشاركة ← إضافة إلى الشاشة الرئيسية. فعّل «فتح كتطبيق ويب» إذا ظهر، واضغط «إضافة».'
      : 'افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». إذا لم يظهر الخيار، افتح الرابط مباشرةً في Chrome أو Edge بدلًا من المتصفح داخل التطبيقات.';
    if (!emit('masar:install-help', {ios, instructions})) return;
    if (ios && iosGuide) {
      openIOS();
      return;
    }
    steps.textContent = instructions;
    if (!help.open) help.showModal();
  };
  window.addEventListener('beforeinstallprompt', event => {
    if (isInstalled()) return;
    event.preventDefault();
    pending = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    pending = null;
    if (help.open) help.close();
    emit('masar:install-result', {outcome:'accepted'});
    refresh();
  });
  standalone.addEventListener?.('change', refresh);
  button.addEventListener('click', async () => {
    if (isInstalled() || asking) return;
    if (!pending) return showHelp();
    const prompt = pending;
    pending = null;
    asking = true;
    try {
      await prompt.prompt();
      const outcome = (await prompt.userChoice)?.outcome;
      if (outcome === 'accepted') installed = true;
      if (outcome) emit('masar:install-result', {outcome});
    } catch {
      if (!isInstalled()) showHelp();
    } finally {
      asking = false;
      refresh();
    }
  });
  refresh();
  const maybeOpenIOS = () => {if (location.hash === '#install-iphone') openIOS();};
  window.addEventListener('hashchange', maybeOpenIOS);
  maybeOpenIOS();
})();
