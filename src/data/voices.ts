export interface VoiceTestimonial {
  title: string;
  tag: string;
  quote: string;
}

export const voiceTestimonials: VoiceTestimonial[] = [
  {
    title: 'Cảm nhận của phụ huynh',
    tag: 'Mẫu nội dung',
    quote: '“Con hào hứng kể lại những gì đã học và mong chờ buổi học tiếp theo.”',
  },
  {
    title: 'Cảm nhận của học viên',
    tag: 'Mẫu nội dung',
    quote: '“Con thích nhất là được tự làm sản phẩm và thấy nó hoạt động.”',
  },
];

export const voicesIllustration = {
  src: '/images/voices-classroom.webp',
  alt: 'Minh họa lớp học công nghệ',
} as const;
