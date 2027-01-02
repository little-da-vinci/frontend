import { SITE_CONTACT } from './site';

export const AGE_OPTIONS = ['6', '7', '8', '9', '10', '11', '12', '13', '14', '15+'];

export const EXP_OPTIONS = ['Chưa từng', 'Đã học Scratch hoặc tương tự', 'Đã làm game, app hoặc robot'];

export const TIME_OPTIONS = ['Sáng thứ Bảy', 'Chiều thứ Bảy', 'Sáng Chủ nhật', 'Chiều Chủ nhật', 'Linh hoạt'];

export const AFTER_REGISTER_STEPS = [
  { title: 'Xác nhận lịch', description: 'Chúng tôi gọi hoặc nhắn Zalo để chọn buổi học thử phù hợp.' },
  {
    title: 'Con học thử',
    description: 'Con làm một sản phẩm nhỏ cùng mentor và các bạn; phụ huynh có thể ngồi xem.',
  },
  {
    title: 'Tư vấn lộ trình',
    description: 'Mentor chia sẻ nhận xét và gợi ý khóa học phù hợp. Không bắt buộc đăng ký.',
  },
];

export const REGISTER_CONTACTS = [
  {
    icon: 'phone' as const,
    label: 'Hotline',
    value: SITE_CONTACT.phoneDisplay,
    href: SITE_CONTACT.phoneHref,
  },
  {
    icon: 'chat' as const,
    label: 'Zalo',
    value: SITE_CONTACT.zaloDisplay,
    href: SITE_CONTACT.zaloHref,
    external: true,
  },
  ...(SITE_CONTACT.address.startsWith('[')
    ? []
    : [
        {
          icon: 'pin' as const,
          label: 'Địa chỉ',
          value: SITE_CONTACT.address,
        },
      ]),
];
