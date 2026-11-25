
export function formatApiDate(value) {
  if (!value) return "";
  if (/^\d{4}\.\d{2}\.\d{2}$/.test(value)) return value;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10).replaceAll("-", ".");

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return value;

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

export function toBackendDate(value) {
  return value ? value.replaceAll(".", "-") : "";
}

function toSlug(value) {
  return String(value || "product")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeBackendStatus(status) {
  const normalized = String(status || "AVAILABLE").toUpperCase();
  if (normalized === "LIVE" || normalized === "PUBLISHED" || normalized === "AVAILABLE") return "AVAILABLE";
  if (normalized === "PRE-ORDER" || normalized === "PRE_ORDER" || normalized === "SCHEDULED") return "PRE_ORDER";
  if (normalized === "SOLD OUT" || normalized === "SOLD_OUT") return "SOLD_OUT";
  return "AVAILABLE";
}

function normalizeAdminStatus(status) {
  const normalized = String(status || "Live").toUpperCase().replaceAll("_", "-");
  if (normalized === "AVAILABLE") return "Live";
  if (normalized === "PRE-ORDER") return "Pre-order";
  if (normalized === "SOLD-OUT") return "Sold out";
  return status || "Live";
}

export function transformBackendProduct(product) {
  return {
    id: product.product_id,
    title: product.title,
    category: String(product.category_id || "music").toUpperCase(),
    type: product.type,
    deliveryType: product.delivery_type ?? "",
    price: String(product.price ?? "0"),
    shipsOn: product.ships_on,
    availabilityNote: product.availability_note,
    description: product.description,
    href: product.href,
    status: normalizeAdminStatus(product.status),
    imageUrl: product.image_url,
  };
}

export function transformAdminStoreToBackend(item) {
  const productId = item.id || toSlug(`${item.title}-${item.type}`);

  return {
    product_id: productId || toSlug(`${item.title}-${item.type}`),
    category_id: String(item.category || "MUSIC").toLowerCase(),
    title: item.title,
    type: item.type,
    // Store is digital-only: these are no longer edited in the form, existing values are kept.
    delivery_type: item.deliveryType || "DIGITAL",
    price: Number(item.price),
    status: normalizeBackendStatus(item.status),
    ships_on: item.shipsOn || item.ships_on || "Instant delivery",
    image_url: item.imageUrl ?? "",
    availability_note: item.availabilityNote || "PDF sent by email after payment.",
    description: Array.isArray(item.description)
      ? item.description
      : String(item.description ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
    href: item.href || `/store/product/${productId || toSlug(`${item.title}-${item.type}`)}`,
  };
}

export function transformGenericModuleItem(item) {
  return {
    ...item,
    date: formatApiDate(item.date ?? item.publish_date ?? item.release_date ?? item.show_date),
  };
}

export function transformGenericModuleToBackend(item) {
  return {
    ...item,
    date: toBackendDate(item.date),
    publish_date: toBackendDate(item.date),
    release_date: toBackendDate(item.date),
    show_date: toBackendDate(item.date),
  };
}

export function transformContentToBackend(pageKey, item) {
  const fields = {
    news: ["source", "url", "summary"],
    music: ["releaseType", "platform", "streamUrl", "shopUrl", "youtubeUrl"],
    video: ["label", "videoUrl", "teaserUrl"],
  };
  const result = Object.fromEntries(["id", "title", "status", "imageUrl", "date", ...fields[pageKey]]
    .filter(key => item[key] !== undefined)
    .map(key => [key, key === "date" ? toBackendDate(item[key]) : item[key]]));
  // Clear legacy trim metadata on save, including records edited in older Admin.
  return pageKey === 'video' ? { ...result, teaserStartSeconds: null, teaserEndSeconds: null } : result;
}
