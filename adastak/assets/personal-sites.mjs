// Only explicitly published personal sites resolve here. The prototype uses
// the same approved, fictional profile source as the homepage example.
const publishedSites = Object.freeze({
  sara: Object.freeze({
    slug: "sara",
    name: "سارة الحربي",
    city: "المدينة المنورة",
    demo: true,
    profileAction: "getExamplePhotographer",
  }),
});

export function personalSiteForPath(pathname) {
  const match = /^\/([a-z0-9-]+)\/?$/.exec(pathname);
  return match && Object.hasOwn(publishedSites, match[1]) ? publishedSites[match[1]] : null;
}
