export const navItems = [
  { id: "overview", label: "Overview", href: "/admin" },
  { id: "music", label: "Music", href: "/admin/music" },
  { id: "store", label: "Store", href: "/admin/store" },
  { id: "news", label: "News", href: "/admin/news" },
];

export const metrics = [
  { label: "Monthly streams", value: "1.28M", delta: "+18.4%", tone: "positive" },
  { label: "Store revenue", value: "$42.8K", delta: "+9.1%", tone: "positive" },
  { label: "Orders pending", value: "128", delta: "24 urgent", tone: "warning" },
  { label: "Newsletter list", value: "84.2K", delta: "+2.6K", tone: "positive" },
];

export const activityItems = [
  { label: "Pre: Prema vinyl campaign", meta: "Store campaign", status: "Live" },
  { label: "Mr Giot video premiere", meta: "Video release", status: "Scheduled" },
  { label: "ZhongSin press recap", meta: "News article", status: "Draft" },
  { label: "Digital bundle price check", meta: "Store audit", status: "Review" },
];

export const musicItems = [
  {
    title: "Giot nuoc mat cuoi",
    type: "Official Release",
    platform: "YouTube",
    status: "Published",
    streams: "418K",
    date: "2026.03.27",
  },
  {
    title: "I Played Carmen",
    type: "Live Performance",
    platform: "YouTube",
    status: "Published",
    streams: "192K",
    date: "2026.02.18",
  },
  {
    title: "Pre: Prema",
    type: "Digital Release",
    platform: "Spotify",
    status: "Scheduled",
    streams: "Pre-save",
    date: "2026.06.14",
  },
  {
    title: "Exit Sign",
    type: "YouTube Release",
    platform: "YouTube",
    status: "Draft",
    streams: "-",
    date: "2026.07.02",
  },
];

export const storeProducts = [
  {
    title: "Pre: Prema",
    type: "VINYL",
    category: "Music",
    price: "$29.99",
    stock: "214",
    status: "Pre-order",
  },
  {
    title: "Pre: Prema",
    type: "DIGITAL",
    category: "Music",
    price: "$9.99",
    stock: "Unlimited",
    status: "Live",
  },
  {
    title: "Signature Hoodie",
    type: "APPAREL",
    category: "Merch",
    price: "$62.00",
    stock: "88",
    status: "Pre-order",
  },
  {
    title: "Tour Poster Set",
    type: "PRINT",
    category: "Merch",
    price: "$24.00",
    stock: "46",
    status: "Low stock",
  },
];

export const newsItems = [
  {
    title: "Lee Anh Huy announces new release cycle",
    source: "Official",
    date: "2026.05.21",
    status: "Published",
  },
  {
    title: "Gala music performance recap",
    source: "Thanh Nien",
    date: "2026.05.10",
    status: "Published",
  },
  {
    title: "Visual campaign notes for Pre: Prema",
    source: "Editorial",
    date: "2026.06.01",
    status: "Draft",
  },
  {
    title: "Newsletter early access window",
    source: "CRM",
    date: "2026.06.08",
    status: "Scheduled",
  },
];

export const orderQueue = [
  { id: "LAH-1048", customer: "Minh Tran", item: "Pre: Prema VINYL", total: "$29.99", status: "Payment review" },
  { id: "LAH-1047", customer: "Anna Lee", item: "Signature Hoodie", total: "$62.00", status: "Packing" },
  { id: "LAH-1046", customer: "Huy Nguyen", item: "Digital Bundle", total: "$9.99", status: "Delivered" },
];
