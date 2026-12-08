// Vietnamese presentation only. Internal field/status values stay compatible with the API.
export const pages = {
  dashboard: { title: "Tổng quan", icon: "grid", group: "Không gian làm việc" },
  home: {
    title: "Trang chủ",
    singular: "nội dung trang chủ",
    icon: "home",
    description: "Chuẩn bị tiêu đề, hình ảnh và nút giới thiệu trên trang chủ.",
    add: "Thêm nội dung",
  },
  news: {
    title: "Bài viết",
    singular: "bài viết",
    icon: "article",
    description: "Quản lý tin tức và các bài viết về LAH.",
    add: "Thêm bài viết",
  },
  music: {
    title: "Âm nhạc",
    singular: "bản phát hành",
    icon: "music",
    description: "Sắp xếp album, đĩa đơn và đường dẫn nghe nhạc.",
    add: "Thêm bản phát hành",
  },
  video: {
    title: "Video",
    singular: "video",
    icon: "video",
    description: "Quản lý video âm nhạc và nội dung giới thiệu.",
    add: "Thêm video",
  },
  tour: {
    title: "Lịch diễn",
    singular: "lịch diễn",
    icon: "calendar",
    description: "Cập nhật thời gian, địa điểm và thông tin buổi diễn.",
    add: "Thêm lịch diễn",
  },
  gallery: {
    title: "Thư viện ảnh",
    singular: "hình ảnh",
    icon: "image",
    description: "Chuẩn bị hình ảnh và chú thích cho các hoạt động của LAH.",
    add: "Thêm hình ảnh",
  },
  profile: {
    title: "Hồ sơ nghệ sĩ",
    icon: "user",
    description: "Giới thiệu nghệ sĩ, tiểu sử và thông tin liên hệ.",
  },
  orders: {
    title: "Đơn hàng",
    icon: "bag",
    description: "Đơn VietQR, đối soát thanh toán và email giao sản phẩm số.",
  },
  store: {
    title: "Sản phẩm",
    singular: "sản phẩm",
    icon: "bag",
    description: "Quản lý thông tin sản phẩm hiển thị trên cửa hàng LAH.",
    add: "Thêm sản phẩm",
  },
  newsletter: {
    title: "Người đăng ký",
    singular: "người đăng ký",
    icon: "mail",
    description:
      "Người đăng ký nhận tin từ website, mới nhất ở trên. Trang này chỉ để xem; người đăng ký tự xác nhận qua email.",
    add: "Thêm liên hệ",
  },
  settings: {
    title: "Hướng dẫn",
    icon: "help",
    description: "Thông tin tài khoản và hướng dẫn quản lý website.",
  },
};

// Menu chỉ hiện module đang dùng thật trên website. Trang chủ, Lịch diễn, Thư viện ảnh,
// Hồ sơ nghệ sĩ (local draft / ẩn trên website) bỏ khỏi menu từ 09/12/2026 nhưng route vẫn giữ.
export const navigation = [
  { label: "", items: ["dashboard"] },
  { label: "Nội dung", items: ["news", "music", "video"] },
  { label: "Cửa hàng", items: ["store", "orders"] },
  { label: "Quản trị", items: ["newsletter", "settings"] },
];
export const pageHref = (key) =>
  key === "dashboard" ? "/admin" : `/admin/${key}`;
export const labels = {
  title: "Tiêu đề",
  headline: "Tiêu đề chính",
  heroImage: "Đường dẫn ảnh",
  ctaLabel: "Nội dung nút bấm",
  releaseType: "Loại phát hành",
  platform: "Nền tảng nghe nhạc",
  streamUrl: "Đường dẫn nghe nhạc",
  youtubeUrl: "YouTube / MV — nút View More",
  shopUrl: "Đường dẫn mua nhạc",
  status: "Trạng thái",
  date: "Ngày",
  source: "Nguồn bài viết",
  url: "Đường dẫn bài viết",
  summary: "Tóm tắt",
  label: "Nhãn hiển thị",
  videoUrl: "Đường dẫn video",
  teaserUrl: "Video nền MP4 / WebM (tùy chọn)",
  category: "Danh mục",
  type: "Loại sản phẩm",
  price: "Giá bán (VND)",
  deliveryType: "Hình thức giao hàng",
  imageUrl: "Đường dẫn ảnh",
  shipsOn: "Thông tin giao / nhận",
  availabilityNote: "Thông tin tình trạng",
  description: "Mô tả sản phẩm",
  href: "Đường dẫn riêng",
  tourName: "Tên chương trình",
  city: "Thành phố",
  venue: "Địa điểm",
  detailsLabel: "Nội dung nút xem chi tiết",
  detailsUrl: "Đường dẫn chi tiết",
  caption: "Chú thích",
  email: "Email",
  firstName: "Tên",
  lastName: "Họ",
  country: "Quốc gia / khu vực",
  createdAt: "Ngày đăng ký",
  publicName: "Tên nghệ sĩ",
  location: "Địa điểm hoạt động",
  genreTags: "Thể loại âm nhạc",
  contact: "Liên hệ quản lý",
  biography: "Tiểu sử",
};
export const optionLabels = {
  DIGITAL: "Digital — PDF qua email",
  PHYSICAL: "Hàng vật lý — giao tại Việt Nam",
  Pending: "Chờ xác nhận email",
  Active: "Đã xác nhận",
  Unsubscribed: "Đã hủy đăng ký",
  Live: "Đang bán",
  "Pre-order": "Đặt trước",
  "Sold out": "Hết hàng",
  Draft: "Bản nháp",
  Scheduled: "Đã lên lịch",
  Published: "Đã xuất bản",
  MUSIC: "Âm nhạc",
  MERCH: "Vật phẩm",
  ALBUM: "Album",
  "SINGLE & EP": "Đĩa đơn & EP",
  COMPILATION: "Tuyển tập",
  MOVIE: "Nhạc phim",
  OTHER: "Khác",
  "NEW VIDEO": "Video mới",
  FEATURED: "Nổi bật",
  ARCHIVE: "Lưu trữ",
};
export const hints = {
  title: "Dùng tên ngắn gọn để dễ tìm và nhận biết.",
  imageUrl: "Dán đường dẫn ảnh đã có. Với Bài viết, Âm nhạc và Video, có thể tải ảnh PNG, JPEG hoặc WebP tối đa 5 MB. Ảnh lớn được tự tối ưu để tải nhanh; file gốc trên máy được giữ nguyên.",
  heroImage: "Dán đường dẫn đầy đủ đến ảnh, bắt đầu bằng https://.",
  price:
    "Nhập số tiền bằng VND, không có phần thập phân. Ví dụ: 99000.",
  type: "Ví dụ: Vinyl, CD, Digital hoặc Áo thun. Giữ đúng loại sản phẩm thực tế.",
  shipsOn: "Ví dụ: Giao từ ngày 30/11 hoặc Gửi hướng dẫn nhận qua email.",
  availabilityNote: "Thông tin khách cần biết, ví dụ: Nhận đặt trước.",
  description:
    "Viết mỗi đoạn trên một dòng. Nội dung này hiển thị trên trang sản phẩm.",
  href: "Có thể để trống để dùng trang sản phẩm mặc định.",
  status:
    "Chọn tình trạng thực tế. Sản phẩm hết hàng sẽ không thể thêm vào giỏ.",
  platform: "Tên nền tảng của nút Stream, ví dụ Spotify hoặc Apple Music. Tên này hiển thị cạnh bản phát hành.",
  streamUrl: "Nút Stream mở liên kết này. Dán link bài hát/album trên Spotify, Apple Music hoặc nền tảng bạn chọn.",
  youtubeUrl: "Link YouTube riêng của bài hát/MV. Nút View More mở link này; để trống sẽ ẩn nút.",
  shopUrl: "Nút Shop mở trang mua nhạc/sản phẩm này. Để trống nếu chưa bán.",
  videoUrl: "Link YouTube của video cụ thể cho nút Play mở bản đầy đủ. Video nền tải và chọn đoạn ở bên dưới.",
  teaserUrl: "Tải MP4/WebM hoặc nhập link file trực tiếp rồi chọn đoạn lặp 1–60 giây. Để trống hoặc clip lỗi thì hiện ảnh bìa.",
  email: "Nhập địa chỉ email hợp lệ. Thao tác này không gửi email.",
};

export function fieldLabel(pageKey, key) {
  if (key === "title" && pageKey === "store") return "Tên sản phẩm";
  if (key === "title" && pageKey === "music") return "Tên bản phát hành";
  return labels[key] || key;
}
