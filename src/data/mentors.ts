export interface MentorProfile {
  name: string;
  role: string;
  img: string;
  bio: string[];
}

export const mentorProfiles: MentorProfile[] = [
  {
    name: 'MSc. Phạm Minh Khang',
    role: 'Cố vấn chương trình đào tạo',
    img: '/images/mentors/pham-minh-khang.png',
    bio: [
      'Thạc sĩ Trí tuệ Nhân tạo – NUS',
      'Giám đốc – ComputerXplorers Southwark (Anh Quốc)',
      '5 năm nghiên cứu phát triển công nghệ xe hơi tự hành và hơn 1 năm đào tạo công nghệ cho trẻ',
    ],
  },
  {
    name: 'MSc. Nguyễn Ngọc Hà',
    role: 'Cố vấn chương trình đào tạo',
    img: '/images/mentors/nguyen-ngoc-ha.png',
    bio: [
      'Thạc sĩ Công nghệ Phần mềm – NUS',
      'Quản lý cấp trung – DBS Bank (Singapore)',
      'Hơn 20 năm kinh nghiệm về lĩnh vực phát triển phần mềm, hệ thống CNTT',
    ],
  },
  {
    name: 'PhD. Lâm Chí Thành',
    role: 'Cố vấn chương trình đào tạo',
    img: '/images/mentors/lam-chi-thanh.png',
    bio: [
      'Tiến sĩ Trí tuệ nhân tạo – Chương trình hợp tác NUS & MIT',
      'Chuyên viên nghiên cứu – Citadel Securities (Hoa Kỳ)',
      '7 năm nghiên cứu thuật toán và ứng dụng trí tuệ nhân tạo',
    ],
  },
  {
    name: 'BSc. Đinh Đăng Khoa',
    role: 'Cố vấn chương trình đào tạo',
    img: '/images/mentors/dinh-dang-khoa.png',
    bio: [
      'Cử nhân Khoa học máy tính',
      'Senior Developer – Bosch Logistics Vietnam',
      '3 năm kinh nghiệm về phát triển phần mềm và đào tạo nhân lực mới',
    ],
  },
];
