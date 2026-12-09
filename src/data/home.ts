export const HERO_DATA = {
  eyebrow: 'Little Da Vinci Tech Academy · Hành trình khám phá',
  lead: 'Một không gian để trẻ nuôi dưỡng đam mê, giữ trọn sự tò mò và hình thành thói quen chủ động, bắt đầu từ những trải nghiệm công nghệ gần gũi.',
  values: ['Đam mê', 'Tò mò', 'Chủ động'],
  primaryCtaLabel: 'Bắt đầu hành trình',
  secondaryCta: { label: 'Đồng hành cùng chúng tôi', href: '/hop-tac' },
  trust: [
    { icon: 'cap' as const, text: 'Cố vấn từ NUS, MIT, DBS, Bosch' },
    { icon: 'plane' as const, text: 'Mô hình khởi nguồn từ lớp học công nghệ tại Anh Quốc' },
  ],
  photo: {
    src: '/images/hero-classroom.webp',
    width: 1200,
    height: 940,
    alt: 'Mentor cùng nhóm học sinh khám phá bo mạch micro:bit',
  },
  tags: [
    { variant: 'lime' as const, text: '✳ Khám phá cùng bạn bè' },
    { variant: 'white' as const, text: '✦ Học qua thực nghiệm' },
  ],
} as const;

export const PROBLEM_DATA = {
  eyebrow: 'Trăn trở của chúng tôi',
  intro: 'Chúng tôi từng là những học sinh như thế:',
  pains: [
    'Chạy đua điểm số nhiều hơn hiểu bản chất vấn đề',
    'Nhìn dấu hiệu, ráp công thức thay vì tự tư duy tìm lời giải',
    'Ít thực nghiệm, ít được thử và sai',
    'Góc nhìn khác chuẩn thường bị xem là sai',
    'Học để làm hài lòng người lớn, chưa biết mình muốn trở thành ai',
  ],
  videoLabel: 'Video: Đâu là cách học tốt hơn, ý nghĩa hơn?',
  videoNote: 'Đang được hoàn thiện, sẽ ra mắt sớm.',
  moreLink: { label: 'Câu chuyện hình thành dự án', href: '/ve-chung-toi' },
} as const;

export const METHOD_HOME_DATA = {
  eyebrow: 'Phương pháp',
  lead: 'Được lồng ghép vào giáo án của mọi khóa học.',
  cycleItems: [
    {
      word: 'Đam mê',
      description: 'Động cơ bền vững thay cho điểm số. Con bắt đầu từ trải nghiệm gần gũi để tìm thấy điều mình yêu thích.',
    },
    {
      word: 'Tò mò',
      description: 'Biểu hiện của đam mê thật sự: không ngừng hỏi “Vì sao?”, “Nếu không có nó thì sao?”.',
    },
    {
      word: 'Chủ động',
      description: 'Tự đặt giả thuyết, thực nghiệm, phản biện và tìm lời giải. Mỗi khám phá lại nuôi thêm đam mê.',
    },
  ],
  loopCaption: '↺ Thành tựu nuôi dưỡng đam mê, và vòng tuần hoàn tiếp tục',
  highlights: [
    {
      title: 'Lớp học như câu lạc bộ',
      description: 'Một sân chơi khám phá, không ngồi nghe giảng làm theo mà không hiểu mình đang làm gì.',
    },
    {
      title: 'Khám phá, không nhồi nhét',
      description: 'Con khám phá công cụ và cách nó ứng dụng vào đời sống, vào bất kỳ ngành nghề nào.',
    },
    {
      title: 'Phát hiện thế mạnh khác',
      description: 'Qua trò chơi và thử thách: giải đố, chiến thuật, nghệ thuật, ghi nhớ, tưởng tượng, diễn đạt.',
    },
  ],
  moreLink: { label: 'Tìm hiểu phương pháp', href: '/phuong-phap' },
} as const;

export const VOICES_HOME_DATA = {
  eyebrow: 'Những điều đọng lại',
  photo: {
    src: '/images/voices-classroom.webp',
    width: 900,
    height: 705,
    alt: 'Học sinh cùng mentor thực hành với bo mạch micro:bit',
  },
  photoSlots: ['Ảnh lớp học', 'Ảnh trình diễn sản phẩm'],
  partnerSlot: {
    title: 'Đối tác đồng hành',
    description: 'Cảm nhận và logo của các đơn vị hợp tác sẽ xuất hiện tại đây.',
  },
  moreLink: { label: 'Xem thêm cảm nhận và hình ảnh', href: '/cam-nhan' },
} as const;

export const RUNWAY_PATHS = [
  {
    variant: 'lime' as const,
    tag: 'Đơn vị & tổ chức',
    title: 'Hợp tác vận hành, kinh doanh, đồng hành dài hạn',
    description: 'Trường học, trung tâm, doanh nghiệp, quỹ và tổ chức quan tâm đến giáo dục.',
    ctaLabel: 'Trao đổi hợp tác',
    ctaVariant: 'primary' as const,
    href: '/hop-tac?ai=to-chuc#lien-he-hop-tac',
  },
  {
    variant: 'light' as const,
    tag: 'Cá nhân',
    title: 'Chung tay xây dựng giá trị dự án',
    description: 'Mentor, chuyên gia, giáo viên và những bạn trẻ nhiệt huyết với giáo dục.',
    ctaLabel: 'Tham gia cùng chúng tôi',
    ctaVariant: 'primary' as const,
    href: '/hop-tac?ai=ca-nhan#lien-he-hop-tac',
  },
  {
    variant: 'light' as const,
    tag: 'Phụ huynh',
    title: 'Tìm hiểu chương trình cho con',
    description: 'Lộ trình, học phí, lịch học và buổi học thử.',
    ctaLabel: 'Xem khóa học',
    ctaVariant: 'outline' as const,
    href: '/khoa-hoc',
  },
] as const;
