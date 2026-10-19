export type MethodCardTone = 'white' | 'violet' | 'lime';

export interface MethodPrinciple {
  icon: string;
  title: string;
  description: string;
  tone: MethodCardTone;
}

export interface MethodFocus {
  number: string;
  title: string;
  description: string;
  tone: MethodCardTone;
}

export const educationPrinciples: MethodPrinciple[] = [
  {
    icon: '◎',
    title: 'Không định hướng nghề nghiệp quá sớm',
    description:
      'Công nghệ có mặt trong sức khỏe, nghệ thuật và đời sống, không chỉ dành cho người muốn trở thành kỹ sư công nghệ.',
    tone: 'white',
  },
  {
    icon: '?',
    title: 'Không cầm tay chỉ việc',
    description:
      'Thay vì đưa ngay đáp án, mentor cùng trẻ đặt câu hỏi và tìm hiểu logic phía sau mỗi hiện tượng.',
    tone: 'violet',
  },
  {
    icon: '✦',
    title: 'Không chỉ truyền đạt kiến thức',
    description:
      'Trẻ rèn luyện tư duy chủ động, sự kiên nhẫn, khả năng hợp tác và cách vận dụng công nghệ.',
    tone: 'lime',
  },
];

export const actionFocuses: MethodFocus[] = [
  {
    number: '01',
    title: 'Khơi gợi đam mê',
    description: 'Khởi đầu từ các trải nghiệm công nghệ gần gũi và ứng dụng thực tế.',
    tone: 'white',
  },
  {
    number: '02',
    title: 'Kích thích tò mò',
    description: 'Không ngừng hỏi “Vì sao?”, phân tích và khám phá thêm những khả năng mới.',
    tone: 'violet',
  },
  {
    number: '03',
    title: 'Hình thành tính chủ động',
    description: 'Khuyến khích tự sáng tạo, hợp tác, đặt câu hỏi và chủ động tìm kiếm trợ giúp.',
    tone: 'lime',
  },
];

export const missionFoot =
  'Từng bước hình thành cộng đồng khám phá khoa học và công nghệ, nơi trẻ cùng bạn bè và mentor nuôi dưỡng ý tưởng.';
