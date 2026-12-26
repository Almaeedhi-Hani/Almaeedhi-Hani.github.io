'use strict';
(() => {
  const makeDriver = window.driver?.js?.driver;
  const open = document.getElementById('app-install-tour');
  if (!makeDriver || !open) return;
  const install = document.getElementById('app-install');
  const banner = document.getElementById('app-install-banner');
  const anchor = document.getElementById('app-install-tour-anchor');
  const done = document.getElementById('app-install-tour-done');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inTour = false;
  let advanced = false;
  let outcomeText = {};
  const driver = makeDriver({
    animate: !prefersReduced, smoothScroll: !prefersReduced,
    overlayColor: '#090510', overlayOpacity: .84, stagePadding: 5, stageRadius: 12,
    disableActiveInteraction: false, allowClose: false, allowKeyboardControl: false,
    overlayClickBehavior: 'none', showButtons: [], popoverOffset: 10, popoverClass: 'masar-install-popover',
    onPopoverRender(popover) {
      popover.wrapper.dir = 'rtl';
      popover.wrapper.lang = 'ar';
      if (advanced) {
        popover.title.textContent = outcomeText.title;
        popover.description.textContent = outcomeText.description;
      }
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.textContent = 'تخطي';
      skip.className = 'masar-tour-skip';
      skip.addEventListener('click', finish);
      popover.wrapper.append(skip);
      // The highlighted control, not a Driver navigation button, is the active step.
      (advanced ? done : install).focus({preventScroll:true});
    },
    onDestroyed() {
      inTour = false;
      advanced = false;
      anchor.hidden = true;
      if (!banner.hidden) open.focus({preventScroll:true});
    }
  });
  const first = {
    element:install, popover:{title:'١ من ٢: اضغط «ثبّت مَسار»',description:'اضغط الزر الأبيض نفسه. إذا كان متصفحك يدعم التثبيت، سيظهر طلب التأكيد من المتصفح.',side:'bottom',align:'center'}
  };
  function finish() { if (inTour) driver.destroy(); }
  function next(title, description, label) {
    if (!inTour || advanced) return;
    advanced = true;
    outcomeText = {title, description};
    done.textContent = label;
    anchor.hidden = false;
    driver.moveNext();
  }
  open.hidden = false;
  open.addEventListener('click', () => {
    if (inTour || banner.hidden) return;
    inTour = true;
    advanced = false;
    // Supply a second step at start so Driver keeps both stage indexes valid.
    driver.setSteps([first, {element:done,popover:{title:'٢ من ٢: أكمل التثبيت',description:'تابع الخطوات الظاهرة.',side:'bottom',align:'center'}}]);
    driver.drive(0);
  });
  done.addEventListener('click', finish);
  window.addEventListener('masar:install-help', event => {
    if (!inTour || advanced) return;
    const {ios, instructions} = event.detail;
    if (ios) {finish();return;} // Continue in the illustrated Safari dialog.
    event.preventDefault();
    next('٢ من ٢: أكمل من قائمة المتصفح', instructions, 'فهمت، سأكمل من المتصفح');
  });
  window.addEventListener('masar:install-result', event => {
    if (event.detail.outcome === 'accepted') {
      next('٢ من ٢: تم قبول التثبيت', 'تقدر تفتح مَسار من أيقونته بعد ما يكمّل المتصفح التثبيت.', 'إنهاء الجولة');
    } else {
      next('٢ من ٢: لم يكتمل التثبيت', 'تم إغلاق طلب المتصفح. تقدر تعيد المحاولة من زر التثبيت أو من قائمة المتصفح.', 'الرجوع إلى مَسار');
    }
  });
  window.addEventListener('keydown', event => {
    if (inTour && event.key === 'Escape') {
      event.preventDefault();
      finish();
    }
  });
})();
