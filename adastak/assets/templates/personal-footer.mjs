import {approvedFooterSceneMarkup,installApprovedFooterScenes} from "./footer-approved-scenes.mjs?v=130";
import {personalSocialIcons} from "./personal-social.mjs?v=139";
const approvedSceneHTML=Object.freeze({__html:approvedFooterSceneMarkup});
import {pullHintMarkup} from "./footer-pull.mjs?v=119";
// An oversized, responsive signature, using the actual member's approved display name.
// Measure the browser-shaped text, so Arabic ligatures and mixed-script names are preserved.
export function fitSignatureSize(availableWidth, measuredWidth, sampleSize = 64) {
  if (!Number.isFinite(availableWidth) || !Number.isFinite(measuredWidth) || availableWidth <= 0 || measuredWidth <= 0) return null;
  return Math.floor(availableWidth * sampleSize / measuredWidth * 0.985 * 10) / 10;
}
export function personalSignatureName(site) {
  // Sara is the explicit sample profile; never invent Latin spellings for real accounts.
  return site.slug === "sara" && site.profileAction === "getExamplePhotographer" ? "SARA" : (String(site.signatureName||"").trim() || site.name);
}
export function personalFooter(r, React, site) {
  const signatureName = personalSignatureName(site);
  const latin = signatureName === "SARA" && site.slug === "sara" && site.profileAction === "getExamplePhotographer";
  const enableScenes=latin || site.footerScenesEnabled===true;
  const container = React.useRef(null), wordmark = React.useRef(null), pullScene=React.useRef(null);
  React.useEffect(()=>enableScenes?installApprovedFooterScenes(pullScene.current):undefined,[enableScenes]);
  React.useLayoutEffect(() => {
    const box = container.current, word = wordmark.current;
    if (!box || !word) return;
    let disposed = false, previousWidth = -1;
    const fit = (force = false) => {
      if (disposed) return;
      const available = box.clientWidth;
      if (!available || (!force && available === previousWidth)) return;
      previousWidth = available;
      if (latin) {
        // Deliberately crop an original editorial wordmark at the viewport edges.
        // The ref's SVG proportions are 1768:297, not a text font size.
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        const targetWidth = available * 1.12;
        // Keep the large cap height from the reference but trim only 6% per side.
        const targetHeight = available * (mobile ? 2.10 : 1.22) * 297 / 1768;
        const context = document.createElement("canvas").getContext("2d");
        if (!context) return;
        context.font = '400 100px "Archivo Black"';
        const metrics = context.measureText(signatureName);
        const capHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || 72;
        word.style.fontSize = (targetHeight * 100 / capHeight) + "px";
        word.style.whiteSpace = "nowrap";
        word.style.maxWidth = "none";
        word.style.setProperty("--signature-scale", "1");
        const naturalWidth = word.getBoundingClientRect().width;
        if (naturalWidth > 0) word.style.setProperty("--signature-scale", String(targetWidth / naturalWidth));
        return;
      }
      // Shape the entire real name at a fixed measurement size; do not stretch the glyphs.
      word.style.fontSize = "64px";
      word.style.whiteSpace = "nowrap";
      word.style.maxWidth = "none";
      const size = fitSignatureSize(available, word.getBoundingClientRect().width);
      if (size === null) return;
      if (size < 18) {
        word.style.fontSize = "18px";
        word.style.whiteSpace = "normal";
        word.style.maxWidth = "100%";
      } else word.style.fontSize = size + "px";
    };
    fit(true);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => fit()) : null;
    observer?.observe(box);
    const resize = () => fit();
    window.addEventListener("resize", resize, {passive:true});
    document.fonts?.ready.then(() => fit(true));
    if (latin) document.fonts?.load('400 64px "Archivo Black"').then(() => fit(true)).catch(() => {});
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [signatureName, latin]);
  const footer=r.jsxs("footer", {className:"personal-signature-footer pb-safe"+(latin?" personal-signature-latin":""), children:[
    r.jsxs("div", {className:"personal-signature-credit",children:[personalSocialIcons(r,site),r.jsx("a", {href:"/adastak/home/",className:"personal-powered-by",children:"بواسطة عدستك"})]}),
    r.jsx("div", {className:"personal-signature-frame",ref:container,children:
      site.editorDraft?r.jsxs("span",{className:"site-inline-text site-signature-inline","data-inline-field":"signatureName",children:[r.jsx("span",{className:"personal-signature-name site-inline-value",ref:wordmark,dir:latin?"ltr":"auto",children:signatureName}),r.jsx("button",{type:"button",className:"site-pencil","data-inline-pencil":"signatureName","aria-label":"تعديل التوقيع",children:"✎"})]}):r.jsx("span", {className:"personal-signature-name",ref:wordmark,dir:latin?"ltr":"auto",children:signatureName})
    }),
    r.jsxs("div", {className:"personal-signature-meta",children:[
      r.jsx("small", {className:"adastak-copyright",children:"© 2026 شركة تطبيقات وحلول"})
    ]}),
    enableScenes&&r.jsx("div",{className:"pull-discovery-hint",dangerouslySetInnerHTML:{__html:pullHintMarkup}})
  ]});
  return enableScenes?r.jsxs(React.Fragment,{children:[footer,r.jsx("div",{className:"adastak-pull-scene",ref:pullScene,"aria-hidden":true,dangerouslySetInnerHTML:approvedSceneHTML})]}):footer;
}
