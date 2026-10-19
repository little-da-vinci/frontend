export interface CtaPanelData {
  pill: string;
  title: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
  variant: 'default' | 'partner';
}

export const ctaPanels: CtaPanelData[] = [
  {
    pill: 'Dành cho phụ huynh',
    title: 'Khám phá chương trình phù hợp cho con',
    description: 'Xem các khóa học, hoạt động thực hành và lộ trình học tập.',
    buttonLabel: 'Tìm hiểu khóa học',
    buttonHref: '#/khoa-hoc',
    variant: 'default',
  },
  {
    pill: 'Dành cho đối tác giáo dục',
    title: 'Cùng đưa công nghệ vào lớp học',
    description: 'Trao đổi triển khai chương trình tại phòng học của trường hoặc trung tâm đối tác.',
    buttonLabel: 'Khám phá hợp tác',
    buttonHref: '#/hop-tac',
    variant: 'partner',
  },
];
