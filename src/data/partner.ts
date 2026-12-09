export const SCHOOL_MODELS = [
  {
    icon: 'building' as const,
    title: 'CLB công nghệ sau giờ học',
    description: 'Little Da Vinci tổ chức lớp tại trường, theo lộ trình 4 học kỳ.',
    bullets: ['Đội ngũ Little Da Vinci đứng lớp', 'Thiết bị mang đến trường'],
  },
  {
    icon: 'calendar' as const,
    title: 'Ngoại khóa trong giờ',
    description: 'Chuyên đề ngắn (game, micro:bit, robot) lồng ghép vào tiết hoạt động trải nghiệm.',
    bullets: ['Linh hoạt số buổi', 'Sản phẩm trưng bày cuối chuyên đề'],
  },
  {
    icon: 'cap' as const,
    title: 'Đào tạo giáo viên',
    description: 'Chuyển giao giáo án và phương pháp khám phá cho giáo viên của trường.',
    bullets: ['Tập huấn và dự giờ', 'Bộ giáo án và học liệu'],
  },
];

export const PARTNER_STEPS = [
  { title: 'Trò chuyện', description: 'Hiểu mục tiêu, giá trị và nguồn lực của mỗi bên.' },
  { title: 'Đề xuất', description: 'Chọn mô hình, khóa học và lịch phù hợp.' },
  { title: 'Thí điểm', description: 'Một lớp học thử cho học sinh, có giáo viên và phụ huynh dự.' },
  { title: 'Triển khai & báo cáo', description: 'Triển khai chính thức, báo cáo tiến độ và sản phẩm học sinh theo kỳ.' },
];

export const PARTNER_BENEFITS = [
  'Chương trình 12 khóa do cố vấn từ NUS, MIT, DBS, Bosch xây dựng',
  'Phương pháp đã vận hành tại lớp học công nghệ ở Anh Quốc',
  'Học sinh có sản phẩm thật để trưng bày, dự thi',
  'Cùng định hình một dự án giáo dục ngay từ những ngày đầu',
];

export const PARTNER_LOGO_SLOTS = [
  'Logo đối tác',
  'Logo đối tác',
  'Logo đối tác',
  'Logo đối tác',
];

export const PARTNER_AUDIENCE_OPTIONS = [
  { value: '', label: 'Chọn' },
  { value: 'to-chuc', label: 'Đơn vị / tổ chức muốn hợp tác' },
  { value: 'ca-nhan', label: 'Cá nhân muốn chung tay (mentor, giáo viên, tình nguyện viên)' },
  { value: 'phu-huynh', label: 'Phụ huynh' },
];
