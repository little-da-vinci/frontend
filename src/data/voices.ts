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

// Bản nháp gửi phụ huynh/học viên duyệt (S6.3) — chỉ hiển thị khi đã sửa và đồng ý đứng tên
export const HOMEPAGE_TESTIMONIAL_DRAFTS: Testimonial[] = [
  {
    quote:
      'Tối nào học về bé cũng khoe với mẹ trò kéo búa bao do bé tự lập trình trên bảng mạch. Điều mình thích nhất là con không chỉ làm theo, mà còn về hỏi vì sao bảng mạch lại biết mình đang lắc tay.',
    avatar: 'PH',
    author: 'Phụ huynh bé [tên]',
    meta: 'Lớp Micro:bit',
  },
  {
    quote: 'Con thích nhất buổi nhắn tin bằng sóng radio. Con với bạn gửi tin cho nhau qua hai bảng mạch, vui lắm!',
    avatar: 'HV',
    author: '[tên bé]',
    meta: '[tuổi] tuổi',
  },
  {
    quote:
      'Buổi cuối con đứng lên giới thiệu sản phẩm của mình trước cả lớp. Lần đầu tiên mình thấy con tự tin trình bày như vậy.',
    avatar: 'PH',
    author: 'Phụ huynh bé [tên]',
    meta: 'Lớp Micro:bit',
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
