export interface NavLink {
  path: string;
  label: string;
}

export interface JourneyStop {
  id: string;
  label: string;
  stopNumber: string;
  stopBadge: string;
  nextId?: string;
}

export const navLinks: NavLink[] = [
  { path: '/', label: 'Trang chủ' },
  { path: '/phuong-phap', label: 'Phương pháp' },
  { path: '/doi-ngu', label: 'Đội ngũ' },
  { path: '/khoa-hoc', label: 'Khóa học' },
  { path: '/cam-nhan', label: 'Cảm nhận' },
  { path: '/ve-chung-toi', label: 'Về chúng tôi' },
  { path: '/hop-tac', label: 'Hợp tác' },
];

export const journeyStops: JourneyStop[] = [
  { id: 'hero', label: 'Khởi hành', stopNumber: '01', stopBadge: 'CHẶNG 01 / 07', nextId: 'problem' },
  { id: 'problem', label: 'Trăn trở', stopNumber: '02', stopBadge: 'CHẶNG 02 / 07', nextId: 'method' },
  { id: 'method', label: 'Phương pháp', stopNumber: '03', stopBadge: 'CHẶNG 03 / 07', nextId: 'mentors' },
  { id: 'mentors', label: 'Đội ngũ', stopNumber: '04', stopBadge: 'CHẶNG 04 / 07', nextId: 'programs' },
  { id: 'programs', label: 'Khóa học', stopNumber: '05', stopBadge: 'CHẶNG 05 / 07', nextId: 'voices' },
  { id: 'voices', label: 'Cảm nhận', stopNumber: '06', stopBadge: 'CHẶNG 06 / 07', nextId: 'conclude' },
  { id: 'conclude', label: 'Kết nối', stopNumber: '07', stopBadge: 'CHẶNG 07 / 07' },
];
