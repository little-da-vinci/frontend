export interface Testimonial {
  quote: string;
  avatar: string;
  author: string;
  meta: string;
}

export interface StudentProduct {
  id: 'maze' | 'car' | 'robot' | 'minecraft' | 'app' | 'platform';
  artVariant: 'violet' | 'lime' | 'navy';
  title: string;
  meta: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: 'Con hào hứng kể lại những gì đã học và mong chờ buổi học tiếp theo.',
    avatar: 'PH',
    author: '[Tên phụ huynh]',
    meta: 'Phụ huynh bé [tên, tuổi]',
  },
  {
    quote: 'Con thích nhất là được tự làm sản phẩm và thấy nó hoạt động.',
    avatar: 'HV',
    author: '[Tên học viên]',
    meta: '[tuổi] tuổi · Khóa Scratch',
  },
];

export const STUDENT_PRODUCTS: StudentProduct[] = [
  {
    id: 'maze',
    artVariant: 'violet',
    title: 'Game mê cung',
    meta: 'Scratch · [Tên học viên, tuổi]',
  },
  {
    id: 'car',
    artVariant: 'lime',
    title: 'Xe dò đường tránh vật cản',
    meta: 'micro:bit Car · [Tên học viên, tuổi]',
  },
  {
    id: 'robot',
    artVariant: 'navy',
    title: 'Robot vượt thử thách',
    meta: 'VEX IQ · [Tên đội]',
  },
  {
    id: 'minecraft',
    artVariant: 'lime',
    title: 'Thế giới Minecraft có nhiệm vụ',
    meta: 'Minecraft · [Tên học viên, tuổi]',
  },
  {
    id: 'app',
    artVariant: 'violet',
    title: 'Ứng dụng nhắc lịch học',
    meta: 'AppShed · [Tên học viên, tuổi]',
  },
  {
    id: 'platform',
    artVariant: 'navy',
    title: 'Game platform nhiều màn',
    meta: 'Bloxels · [Tên học viên, tuổi]',
  },
];

export const GALLERY_SLOTS = [
  'Ảnh lớp học thật',
  'Ảnh buổi trình diễn',
  'Ảnh làm việc nhóm',
  'Ảnh sản phẩm',
];
