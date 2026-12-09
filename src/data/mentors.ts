export interface PortholeCloud {
  y: string;
  sc: number;
  d: string;
  dl: string;
  front?: boolean;
}

export interface Advisor {
  seatTag: string;
  name: string;
  role: string;
  image: string;
  alt: string;
  cabinBullets: string[];
  detailBullets: string[];
  ldvRole: string;
  portholeClouds: PortholeCloud[];
}

export const ADVISORS: Advisor[] = [
  {
    seatTag: 'Ghế 1A',
    name: 'MSc. Phạm Minh Khang',
    role: 'Cố vấn chương trình đào tạo',
    image: '/images/mentors/pham-minh-khang.png',
    alt: 'Chân dung MSc. Phạm Minh Khang',
    cabinBullets: [
      'Thạc sĩ Trí tuệ Nhân tạo – NUS',
      'Giám đốc – ComputerXplorers Southwark (Anh Quốc)',
      '5 năm nghiên cứu công nghệ xe tự hành, hơn 1 năm đào tạo công nghệ cho trẻ',
    ],
    detailBullets: [
      'Thạc sĩ Trí tuệ Nhân tạo – NUS',
      'Giám đốc – ComputerXplorers Southwark (Anh Quốc)',
      '5 năm nghiên cứu phát triển công nghệ xe hơi tự hành và hơn 1 năm đào tạo công nghệ cho trẻ',
    ],
    ldvRole: 'định hướng phương pháp học qua dự án, mang mô hình lớp học công nghệ từ Anh Quốc về Việt Nam.',
    portholeClouds: [
      { y: '8%', sc: 0.7, d: '14s', dl: '-3s' },
      { y: '44%', sc: 0.5, d: '19s', dl: '-9s' },
      { y: '80%', sc: 0.8, d: '11s', dl: '-5s', front: true },
    ],
  },
  {
    seatTag: 'Ghế 1D',
    name: 'MSc. Nguyễn Ngọc Hà',
    role: 'Cố vấn chương trình đào tạo',
    image: '/images/mentors/nguyen-ngoc-ha.png',
    alt: 'Chân dung MSc. Nguyễn Ngọc Hà',
    cabinBullets: [
      'Thạc sĩ Công nghệ Phần mềm – NUS',
      'Quản lý cấp trung – DBS Bank (Singapore)',
      'Hơn 20 năm kinh nghiệm phát triển phần mềm, hệ thống CNTT',
    ],
    detailBullets: [
      'Thạc sĩ Công nghệ Phần mềm – NUS',
      'Quản lý cấp trung – DBS Bank (Singapore)',
      'Hơn 20 năm kinh nghiệm về lĩnh vực phát triển phần mềm, hệ thống CNTT',
    ],
    ldvRole: 'cố vấn nội dung lập trình và chất lượng chương trình.',
    portholeClouds: [
      { y: '8%', sc: 0.7, d: '17s', dl: '-7s' },
      { y: '44%', sc: 0.5, d: '21s', dl: '-12s' },
      { y: '80%', sc: 0.8, d: '13s', dl: '-7s', front: true },
    ],
  },
  {
    seatTag: 'Ghế 2A',
    name: 'PhD. Lâm Chí Thành',
    role: 'Cố vấn chương trình đào tạo',
    image: '/images/mentors/lam-chi-thanh.png',
    alt: 'Chân dung PhD. Lâm Chí Thành',
    cabinBullets: [
      'Tiến sĩ Trí tuệ Nhân tạo – chương trình hợp tác NUS & MIT',
      'Chuyên viên nghiên cứu – Citadel Securities (Hoa Kỳ)',
      '7 năm nghiên cứu thuật toán và ứng dụng trí tuệ nhân tạo',
    ],
    detailBullets: [
      'Tiến sĩ Trí tuệ nhân tạo – Chương trình hợp tác NUS & MIT',
      'Chuyên viên nghiên cứu – Citadel Securities (Hoa Kỳ)',
      '7 năm nghiên cứu thuật toán và ứng dụng trí tuệ nhân tạo',
    ],
    ldvRole: 'cố vấn nội dung tư duy thuật toán và AI cho học kỳ nâng cao.',
    portholeClouds: [
      { y: '8%', sc: 0.7, d: '20s', dl: '-11s' },
      { y: '44%', sc: 0.5, d: '23s', dl: '-15s' },
      { y: '80%', sc: 0.8, d: '15s', dl: '-9s', front: true },
    ],
  },
  {
    seatTag: 'Ghế 2D',
    name: 'BSc. Đinh Đăng Khoa',
    role: 'Cố vấn chương trình đào tạo',
    image: '/images/mentors/dinh-dang-khoa.png',
    alt: 'Chân dung BSc. Đinh Đăng Khoa',
    cabinBullets: [
      'Cử nhân Khoa học Máy tính',
      'Senior Developer – Bosch Logistics Vietnam',
      '3 năm phát triển phần mềm và đào tạo nhân lực mới',
    ],
    detailBullets: [
      'Cử nhân Khoa học máy tính',
      'Senior Developer – Bosch Logistics Vietnam',
      '3 năm kinh nghiệm về phát triển phần mềm và đào tạo nhân lực mới',
    ],
    ldvRole: 'cố vấn nội dung phần mềm và đào tạo giáo viên đứng lớp.',
    portholeClouds: [
      { y: '8%', sc: 0.7, d: '23s', dl: '-15s' },
      { y: '44%', sc: 0.5, d: '25s', dl: '-18s' },
      { y: '80%', sc: 0.8, d: '17s', dl: '-11s', front: true },
    ],
  },
];

export const CABIN_BG_CLOUDS = [
  { y: '6%', sc: 1.6, d: '90s', dl: '-10s' },
  { y: '30%', sc: 1.2, d: '110s', dl: '-70s' },
  { y: '62%', sc: 1.5, d: '100s', dl: '-40s' },
  { y: '88%', sc: 1.8, d: '120s', dl: '-95s' },
] as const;

export const CABIN_FORE_CLOUDS = [
  { y: '12%', sc: 1.3, d: '16s', dl: '-6s' },
  { y: '80%', sc: 1.7, d: '13s', dl: '-2s' },
] as const;

export const YOUNG_TEAM_SLOTS = [
  'Ảnh thành viên 1',
  'Ảnh thành viên 2',
  'Ảnh thành viên 3',
  'Ảnh thành viên 4',
];

export const YOUNG_TEAM_CRITERIA = [
  {
    icon: 'cap' as const,
    title: 'Chuyên môn',
    description: 'CNTT, kỹ thuật, sư phạm tin học, hoặc có sản phẩm công nghệ của riêng mình.',
  },
  {
    icon: 'shield' as const,
    title: 'Thấm nhuần phương pháp',
    description: 'Được hội đồng cố vấn đào tạo về ba giá trị Đam mê, Tò mò, Chủ động trước khi đứng lớp.',
  },
  {
    icon: 'team' as const,
    title: 'Gần gũi với các em',
    description: 'Lớp nhỏ tối đa 8 bạn, để mỗi em đều được lắng nghe.',
  },
];

export const TEAM_STORY = {
  eyebrow: 'Câu chuyện từ đội ngũ',
  title: 'Đam mê tạo ra giá trị mà điểm số không đo được',
  quote:
    'Năm lớp 7, một thành viên của chúng tôi đã tự làm website bán hàng, có cơ sở dữ liệu và thanh toán trực tuyến, từ 15 năm trước, khi chưa có AI.',
  note: 'Bạn ấy không có thành tích nổi bật trong hệ thống đánh giá ở trường. Nhưng niềm đam mê đã giúp bạn tạo ra giá trị khác biệt so với bạn bè đồng trang lứa. [Tên thành viên]',
} as const;
