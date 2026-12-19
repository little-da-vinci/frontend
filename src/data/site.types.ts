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
