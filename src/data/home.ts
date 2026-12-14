export const HERO_DATA = {
  eyebrow: 'Little Da Vinci Tech Academy · Hành trình khám phá',
  lead: 'Đam mê, tò mò và sự chủ động là gốc rễ của mọi hành trình học tập. Tại Little Da Vinci, ba giá trị ấy được nuôi dưỡng qua từng giờ học công nghệ.',
  values: ['Tò mò', 'Tư duy logic', 'Chủ động'],
  primaryCtaLabel: 'Bắt đầu khám phá',
  secondaryCta: { label: 'Cùng đồng hành', href: '/hop-tac' },
  trust: [
    { icon: 'plane' as const, text: 'Từ cảm hứng giáo dục tại Anh đến hành trình khám phá ở Việt Nam.' },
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
  eyebrow: 'Câu chuyện bắt đầu từ chính trăn trở của chúng tôi',
  intro:
    'Khi quá chú trọng việc nhớ đúng và làm đúng mẫu, trẻ có thể thiếu cơ hội đặt câu hỏi, thử sai và hiểu bản chất của vấn đề.',
  pains: [
    'Chạy đua điểm số',
    'Ráp công thức thay vì hiểu bản chất',
    'Ít được thực nghiệm',
    'Khác chuẩn là sai',
    'Học để làm hài lòng người lớn',
  ],
  closing:
    'Khi chia sẻ những trăn trở ấy, chúng tôi gặp những người có cùng mối bận tâm về giáo dục. Little Da Vinci ra đời từ mong muốn góp một phần nhỏ thay đổi cách trẻ đến với tri thức: học vì tò mò, vì đam mê, và vì chính mình.',
  videoLabel: 'Câu chuyện thương hiệu · Vì sao chúng tôi bắt đầu?',
  videoNote: 'Video hoặc chia sẻ từ nhà sáng lập đang được hoàn thiện.',
  moreLink: { label: 'Câu chuyện hình thành dự án', href: '/ve-chung-toi' },
  originHeading: 'Từ một lớp học ở Anh đến hành trình ở Việt Nam',
  originSteps: [
    {
      title: 'Anh Quốc',
      description: 'người sáng lập bắt đầu dạy công nghệ cho trẻ và mở trung tâm đầu tiên.',
    },
    {
      title: 'Lớn dần',
      description: 'trung tâm mở rộng hoạt động, tích lũy kinh nghiệm qua từng lớp học.',
    },
    {
      title: 'Về Việt Nam',
      description: 'kết nối với các anh chị mentor và những bạn trẻ nhiệt huyết với giáo dục.',
    },
    {
      title: 'Cùng xây dựng',
      description: 'lộ trình 4 học kỳ, thể hiện giá trị giáo dục mà dự án theo đuổi.',
    },
    {
      title: 'Hôm nay',
      description: 'tìm kiếm những người đồng hành.',
    },
  ],
};

export const METHOD_HOME_DATA = {
  eyebrow: 'Điều làm nên khác biệt',
  principlesLabel: 'Nguyên tắc giáo dục',
  principles: [
    {
      title: 'Không nhồi nhét, không bó buộc',
      description:
        'Trẻ khám phá công nghệ và cách nó hiện diện trong mọi lĩnh vực, từ sức khỏe, nghệ thuật đến đời sống, thay vì học thuộc khái niệm hay bị định hướng nghề nghiệp quá sớm.',
    },
    {
      title: 'Không cầm tay chỉ việc',
      description:
        'Làm tới đâu, quan sát tới đó, rồi tự hỏi: vì sao nó hoạt động như vậy? Nếu không có công nghệ này thì sao?',
    },
    {
      title: 'Lớp học như câu lạc bộ',
      description:
        'Mỗi buổi học là một sân chơi khám phá và tương tác, không phải ngồi nghe giảng rồi làm theo.',
    },
    {
      title: 'Phát hiện thế mạnh',
      description:
        'Qua trò chơi và thử thách, mentor nhận ra thế mạnh riêng của từng bạn nhỏ: giải đố, chiến thuật, nghệ thuật, tưởng tượng, diễn đạt.',
    },
  ],
  valuesLabel: '3 giá trị cốt lõi',
  valuesLead: 'Ba giá trị này được lồng ghép vào chương trình và giáo án của mọi khóa học.',
  cycleItems: [
    {
      word: 'Đam mê',
      description:
        'Động cơ bền vững nhất. Khi thật sự yêu thích điều mình học, trẻ tự bước tiếp mà không cần điểm số hay hình phạt thúc ép.',
    },
    {
      word: 'Tò mò',
      description:
        'Dấu hiệu của sự quan tâm thật sự. Mỗi điều mới biết lại mở ra một thế giới rộng hơn để tìm hiểu.',
    },
    {
      word: 'Chủ động',
      description:
        'Tự đặt giả thuyết, tự thử nghiệm và phản biện, thay vì chỉ tiếp nhận kiến thức có sẵn.',
    },
  ],
  loopCaption:
    '↺ Vòng tuần hoàn: Đam mê nuôi tò mò, tò mò thúc đẩy sự chủ động, và những điều tự khám phá được lại nuôi lớn đam mê.',
  moreLink: { label: 'Tìm hiểu phương pháp', href: '/phuong-phap' },
};

export const CABIN_HOME_DATA = {
  eyebrow: 'Những đầu tàu dẫn đường',
  lead: 'Từ Anh, Singapore, Hoa Kỳ đến Việt Nam, những nhân lực có chuyên môn về khoa học máy tính, lập trình, robotics và nghiên cứu ứng dụng đã ngồi lại cùng nhau.',
  footNote: 'Cùng những bạn trẻ nhiệt huyết với giáo dục đang đồng hành cùng dự án mỗi ngày.',
  teamLink: { label: 'Gặp gỡ đội ngũ', href: '/doi-ngu' },
  connectLink: { label: 'Kết nối cùng Little Da Vinci', href: '/hop-tac#lien-he-hop-tac' },
} as const;

export const ROADMAP_HOME_DATA = {
  eyebrow: 'Lộ trình khám phá',
  lead: 'Một lộ trình xuyên suốt 4 học kỳ (2 năm) với 12 khóa học, dành cho những bạn nhỏ muốn gắn bó lâu dài. Mỗi học kỳ, các bạn khám phá ba công cụ (thiết kế trò chơi, lập trình và phần cứng/STEM) và thấy chúng được ứng dụng vào cuộc sống xung quanh ra sao.',
  rhythm: 'Nhịp học: Thiết kế trò chơi → Lập trình → Phần cứng/STEM',
  moreLink: { label: 'Xem toàn bộ khóa học', href: '/khoa-hoc' },
} as const;

export const VOICES_HOME_DATA = {
  eyebrow: 'Nhiều giá trị tốt đẹp',
  lead: 'Những khoảnh khắc và chia sẻ từ các lớp học Little Da Vinci đã tổ chức.',
  // Chỉ đăng khi người được trích dẫn đã sửa và đồng ý đứng tên. Trong lúc chờ: ẩn khối trích dẫn.
  showQuotes: false,
  photo: {
    src: '/images/voices-classroom.webp',
    width: 900,
    height: 705,
    alt: 'Học sinh cùng mentor thực hành với bo mạch micro:bit',
  },
  photoSlots: ['Ảnh thật từ lớp học đã tổ chức', 'Khoảnh khắc trình diễn sản phẩm'],
  partnerSlot: {
    title: 'Đối tác đồng hành',
    description: 'Cảm nhận và logo của các đơn vị hợp tác sẽ xuất hiện tại đây.',
  },
  moreLink: { label: 'Xem thêm khoảnh khắc lớp học', href: '/cam-nhan' },
} as const;

export const COMMUNITY_HOME_DATA = {
  eyebrow: 'Nhiều hơn cả một lớp học',
  lead: 'Trong mỗi khóa học, các thầy cô luôn ghi nhận những bạn nhỏ có tố chất và niềm yêu thích công nghệ, để cùng các bạn xây dựng một cộng đồng. Tại đây, dưới sự dẫn dắt của các mentor, các bạn nhỏ được:',
  pillars: [
    'Đề xuất ý tưởng công nghệ cho đời sống và cùng nhau hiện thực hóa',
    'Xây dựng sản phẩm tham gia những cuộc thi mình yêu thích',
    'Cùng giải những bài toán hóc búa',
  ],
  closing:
    'Những ý tưởng tiềm năng sẽ được hỗ trợ gây quỹ tài trợ một phần. Dự án cùng đồng hành với phụ huynh để các bạn nhỏ phát triển trọn vẹn.',
  cta: { label: 'Đồng hành cùng ý tưởng của các bạn nhỏ', href: '/hop-tac?ai=to-chuc#lien-he-hop-tac' },
};

export const RUNWAY_HOME_DATA = {
  eyebrow: 'Một hành trình mới bắt đầu',
  lead: 'Little Da Vinci còn là một dự án non trẻ, vẫn đang học hỏi mỗi ngày. Chúng tôi mong tìm được những đơn vị và cá nhân chung hệ giá trị, để cùng nhau đi những bước vững chắc ngay từ đầu.',
} as const;

export const RUNWAY_PATHS = [
  {
    variant: 'lime' as const,
    tag: 'Dành cho đối tác và người đồng hành',
    title: 'Cùng xây dựng giáo dục khám phá',
    description:
      'Trường học, trung tâm, tổ chức hay cá nhân muốn cùng vận hành, phát triển chương trình hoặc tài trợ ý tưởng của các bạn nhỏ.',
    actions: [
      { label: 'Trò chuyện hợp tác', href: '/hop-tac#lien-he-hop-tac', variant: 'primary' as const },
    ],
  },
  {
    variant: 'light' as const,
    tag: 'Dành cho phụ huynh',
    title: 'Tìm hiểu lớp học cho con',
    description: 'Xem lộ trình, các hoạt động thực hành và nhận tư vấn lớp học phù hợp.',
    actions: [
      { label: 'Xem lộ trình', href: '/khoa-hoc', variant: 'primary' as const },
      { label: 'Nhận tư vấn', href: '/dang-ky', variant: 'outline' as const },
    ],
  },
] as const;
