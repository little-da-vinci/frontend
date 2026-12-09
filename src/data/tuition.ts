export interface PricingTier {
  title: string;
  amount: string;
  unit: string;
  featuredFlag?: string;
  outcomes: string[];
  ctaLabel: string;
  ctaHref: string;
  ctaVariant: 'primary' | 'outline';
}

export interface FaqItem {
  question: string;
  answer: string;
  open?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    title: 'Buổi học thử',
    amount: 'Miễn phí',
    unit: '1 buổi · 90 phút',
    outcomes: [
      'Con làm một sản phẩm nhỏ',
      'Mentor đánh giá đầu vào',
      'Tư vấn lộ trình cho phụ huynh',
    ],
    ctaLabel: 'Đăng ký học thử',
    ctaHref: '/dang-ky',
    ctaVariant: 'outline',
  },
  {
    title: 'Trọn học kỳ (3 khóa)',
    amount: '[x.xxx.000đ]',
    unit: '3 khóa · 24 buổi · ưu đãi [x]%',
    featuredFlag: 'Tiết kiệm nhất',
    outcomes: [
      'Học đủ 3 chủ đề của học kỳ',
      '3 sản phẩm cuối khóa',
      'Nhận xét tiến bộ cuối học kỳ',
      'Ưu tiên giữ chỗ học kỳ sau',
    ],
    ctaLabel: 'Đăng ký tư vấn',
    ctaHref: '/dang-ky',
    ctaVariant: 'primary',
  },
  {
    title: 'Theo từng khóa',
    amount: '[x.xxx.000đ]',
    unit: '1 khóa · 8 buổi × 90 phút',
    outcomes: [
      'Chọn chủ đề con thích nhất',
      '1 sản phẩm cuối khóa',
      'Thiết bị và học liệu tại lớp',
    ],
    ctaLabel: 'Xem 12 khóa học',
    ctaHref: '/khoa-hoc',
    ctaVariant: 'outline',
  },
];

export const SCHEDULE_ROWS = [
  { session: 'Sáng', saturday: '8:30 – 10:00', sunday: '8:30 – 10:00' },
  { session: 'Sáng', saturday: '10:15 – 11:45', sunday: '10:15 – 11:45' },
  { session: 'Chiều', saturday: '14:00 – 15:30', sunday: '14:00 – 15:30' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Con chưa biết gì về lập trình thì học được không?',
    answer:
      'Được. Học kỳ 1 bắt đầu từ Minecraft và Scratch, lập trình bằng cách kéo thả khối lệnh, không cần gõ code hay giỏi tiếng Anh.',
    open: true,
  },
  {
    question: 'Con mấy tuổi thì học được?',
    answer: 'Từ 7 đến 14 tuổi. Con được xếp lớp theo độ tuổi và trình độ sau buổi học thử.',
  },
  {
    question: 'Có cần mang máy tính hay mua thiết bị không?',
    answer: 'Không. Máy tính, bo mạch, xe và robot đều có sẵn tại lớp.',
  },
  {
    question: 'Con có bài tập về nhà không?',
    answer: 'Có thử thách nhỏ, tự nguyện, làm trên máy tính ở nhà với các công cụ miễn phí như Scratch, MakeCode.',
  },
  {
    question: 'Phụ huynh theo dõi tiến độ của con thế nào?',
    answer:
      'Con trình diễn sản phẩm vào buổi cuối khóa, phụ huynh được mời tham dự. Mentor gửi nhận xét sau mỗi khóa và cập nhật qua nhóm Zalo lớp.',
  },
  {
    question: 'Nếu con nghỉ một buổi thì sao?',
    answer: 'Con được học bù ở lớp khác cùng nội dung, khi phụ huynh báo trước.',
  },
  {
    question: 'Học xong lộ trình 4 học kỳ thì con có gì?',
    answer:
      'Con có 12 sản phẩm thật: game, ứng dụng, xe, robot. Con nắm nền tảng tư duy lập trình và có thể tiếp tục với Python, Unity hoặc các cuộc thi robotics.',
  },
  {
    question: 'Con học ở trường rồi, có trùng nội dung không?',
    answer:
      'Chương trình tập trung làm sản phẩm và tư duy khám phá, bổ sung cho môn Tin học ở trường thay vì lặp lại.',
  },
];
