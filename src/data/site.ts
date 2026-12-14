export interface NavItem {
  id: 'trang-chu' | 've-chung-toi' | 'phuong-phap' | 'doi-ngu' | 'khoa-hoc' | 'cam-nhan' | 'hop-tac';
  label: string;
  href: string;
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export const SITE_CONTACT = {
  brandUpper: 'LITTLE DA VINCI TECH ACADEMY',
  brandName: 'Little Da Vinci',
  brandSub: 'Tech Academy',
  tagline: 'Truyền lửa đam mê · Kích thích tò mò · Xây dựng thói quen chủ động.',
  phoneDisplay: '0337 399 579',
  phoneHref: 'tel:+84337399579',
  zaloDisplay: '0337 399 579',
  zaloHref: 'https://zalo.me/0337399579',
  email: 'hello@littledavinci.tech',
  partnerEmail: 'partner@littledavinci.tech',
  address: '[Địa chỉ cơ sở]',
  facebookHref: 'https://facebook.com/',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: 'trang-chu', label: 'Trang chủ', href: '/' },
  { id: 've-chung-toi', label: 'Về chúng tôi', href: '/ve-chung-toi' },
  { id: 'phuong-phap', label: 'Phương pháp', href: '/phuong-phap' },
  { id: 'doi-ngu', label: 'Đội ngũ', href: '/doi-ngu' },
  { id: 'khoa-hoc', label: 'Khóa học', href: '/khoa-hoc' },
  { id: 'cam-nhan', label: 'Cảm nhận', href: '/cam-nhan' },
  { id: 'hop-tac', label: 'Hợp tác', href: '/hop-tac' },
];

export const HEADER_CTA = {
  label: 'Kết nối cùng chúng tôi',
  href: '/hop-tac#lien-he-hop-tac',
} as const;

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Chương trình',
    links: [
      { label: 'Phương pháp', href: '/phuong-phap' },
      { label: 'Lộ trình & khóa học', href: '/khoa-hoc' },
      { label: 'Học phí & lịch học', href: '/hoc-phi' },
      { label: 'Câu hỏi thường gặp', href: '/hoc-phi#faq' },
    ],
  },
  {
    heading: 'Little Da Vinci',
    links: [
      { label: 'Về chúng tôi', href: '/ve-chung-toi' },
      { label: 'Đội ngũ', href: '/doi-ngu' },
      { label: 'Cảm nhận & sản phẩm', href: '/cam-nhan' },
      { label: 'Hợp tác & đồng hành', href: '/hop-tac' },
    ],
  },
  {
    heading: 'Kết nối',
    links: [
      { label: 'Kết nối cùng chúng tôi', href: '/hop-tac#lien-he-hop-tac' },
      { label: 'Phụ huynh: đăng ký học thử', href: '/dang-ky' },
      { label: 'Facebook', href: SITE_CONTACT.facebookHref, external: true },
    ],
  },
];
