// Shared booking composition for both personal templates and the homepage demo.
const format = n => Number(n).toLocaleString("en-US");
export function selectedPackage(packages,id) {
  return Array.isArray(packages) ? packages.find(p => p.id === id) || null : null;
}
export function togglePackage(current,id) { return current === id ? null : id; }
export function bookingMessage({name,eventType,eventDate,hours,pkg}) {
  return [
    `السلام عليكم ${name}، وصلت لك من موقع عدستك.`,
    `نوع المناسبة: ${eventType}`,
    eventDate ? `التاريخ: ${eventDate}` : null,
    Number(hours)>0 ? `عدد الساعات المطلوبة: ${hours}` : null,
    pkg ? `الباقة المختارة: ${pkg.name} (تبدأ من ${format(pkg.price)} ر.س)` : null,
    pkg ? "أرغب بحجز الباقة المختارة. يرجى تأكيد الحجز." : "ممكن تفاصيل الباقات والتوفر؟"
  ].filter(Boolean).join("\n");
}
export function matchedEventType(pkg) {
  const name=String(pkg?.name||"");
  if (name.includes("ملكة") || name.includes("خطوبة")) return "ملكة";
  if (name.includes("زفاف") || name.includes("أعراس") || name.includes("عرس")) return "أعراس";
  return null;
}
