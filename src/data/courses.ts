export type CourseTrack = 'game' | 'code' | 'stem';
export type TermNumber = 1 | 2 | 3 | 4;
export type SuitcaseVariant = 'violet' | 'lime' | 'navy' | 'soft';

export interface Course {
  slug: string;
  term: TermNumber;
  track: CourseTrack;
  tool: string;
  title: string;
  outcome: string;
  project: string;
  life: string;
  skills: string[];
}

export interface ToolSummary {
  name: string;
  description: string;
}

export interface TermSummary {
  term: TermNumber;
  numeral: string;
  label: string;
  title: string;
  suitcaseVariant: SuitcaseVariant;
  suitcaseOutcomes: string[];
  toolSummaries: ToolSummary[];
  overviewDescription: string;
  tools: string[];
}

export interface SyllabusStep {
  label: string;
  description: string;
}

export interface StartingPoint {
  icon: 'plane' | 'gamepad' | 'code';
  title: string;
  prefix: string;
  highlight: string;
  suffix: string;
}

export const TRACKS: Record<CourseTrack, string> = {
  game: 'Thiết kế trò chơi',
  code: 'Lập trình',
  stem: 'Phần cứng / STEM',
};

export const TERMS: Record<TermNumber, string> = {
  1: 'Khám phá',
  2: 'Sáng tạo',
  3: 'Ứng dụng',
  4: 'Nâng cao',
};

export const TERM_SUMMARIES: TermSummary[] = [
  {
    term: 1,
    numeral: '01',
    label: 'Học kỳ 1 · Khám phá',
    title: 'Khám phá',
    suitcaseVariant: 'violet',
    suitcaseOutcomes: [
      'Thế giới Minecraft có nhiệm vụ',
      'Game đầu tiên bằng Scratch',
      'Đèn tự bật khi trời tối với micro:bit',
    ],
    toolSummaries: [
      { name: 'Minecraft', description: 'Xây thế giới bằng khối lệnh' },
      { name: 'Scratch', description: 'Kéo thả tạo hoạt hình' },
      { name: 'Micro:bit', description: 'Lập trình bảng mạch' },
    ],
    overviewDescription: 'Làm quen tư duy lập trình qua trò chơi, kéo thả khối lệnh.',
    tools: ['Minecraft', 'Scratch', 'Micro:bit'],
  },
  {
    term: 2,
    numeral: '02',
    label: 'Học kỳ 2 · Sáng tạo',
    title: 'Sáng tạo',
    suitcaseVariant: 'lime',
    suitcaseOutcomes: ['Game platform nhiều màn', 'Game arcade hoàn chỉnh', 'Xe dò đường như xe tự lái'],
    toolSummaries: [
      { name: 'Bloxels', description: 'Tự thiết kế màn chơi' },
      { name: 'MakeCode Arcade', description: 'Lập trình game cổ điển' },
      { name: 'Micro:bit Car', description: 'Lập trình xe robot' },
    ],
    overviewDescription: 'Tự thiết kế game hoàn chỉnh, lập trình xe chạy bằng cảm biến.',
    tools: ['Bloxels', 'MakeCode Arcade', 'Micro:bit Car'],
  },
  {
    term: 3,
    numeral: '03',
    label: 'Học kỳ 3 · Ứng dụng',
    title: 'Ứng dụng',
    suitcaseVariant: 'navy',
    suitcaseOutcomes: [
      'Thế giới 3D có luật riêng',
      'Ứng dụng chạy trên điện thoại',
      'Mô hình 3D và mạch điện',
    ],
    toolSummaries: [
      { name: 'Kodu', description: 'Dựng thế giới game 3D' },
      { name: 'AppShed', description: 'Tạo ứng dụng di động' },
      { name: 'TinkerCAD', description: 'Thiết kế mô hình 3D' },
    ],
    overviewDescription: 'Thế giới 3D, ứng dụng di động, mô hình 3D và mạch điện.',
    tools: ['Kodu', 'AppShed', 'TinkerCAD'],
  },
  {
    term: 4,
    numeral: '04',
    label: 'Học kỳ 4 · Nâng cao',
    title: 'Nâng cao',
    suitcaseVariant: 'soft',
    suitcaseOutcomes: [
      'Game 3D với công cụ chuyên nghiệp',
      'Code Python, ngôn ngữ của AI',
      'Robot vượt thử thách theo đội',
    ],
    toolSummaries: [
      { name: 'Unity', description: 'Làm game chuyên nghiệp' },
      { name: 'Python', description: 'Lập trình cho AI' },
      { name: 'VEX IQ', description: 'Robot thi đấu' },
    ],
    overviewDescription: 'Công cụ chuyên nghiệp: Unity, Python và robot VEX IQ.',
    tools: ['Unity', 'Python', 'VEX IQ'],
  },
];

export const COURSES: Course[] = [
  {
    slug: 'minecraft',
    term: 1,
    track: 'game',
    tool: 'Minecraft Education',
    title: 'Kiến trúc sư thế giới Minecraft',
    outcome:
      'Con thiết kế một thế giới theo chủ đề, dùng khối lệnh để tự động hóa công việc và tạo nhiệm vụ cho bạn bè chơi thử.',
    project: 'Một thế giới Minecraft có nhiệm vụ và cơ chế tự động do con thiết kế.',
    life: 'Thiết kế ngôi nhà, khu vườn hay ngôi trường mơ ước, và hiểu cách một kiến trúc sư lên kế hoạch cho công trình.',
    skills: ['Tư duy không gian', 'Lập kế hoạch', 'Làm việc nhóm'],
  },
  {
    slug: 'scratch',
    term: 1,
    track: 'code',
    tool: 'Scratch',
    title: 'Lập trình game đầu tiên với Scratch',
    outcome:
      'Con kéo thả khối lệnh để điều khiển nhân vật, dùng điều kiện, vòng lặp và biến điểm số để làm game của riêng mình.',
    project: 'Một game hoặc truyện tranh tương tác con tự lên ý tưởng và lập trình.',
    life: 'Làm thiệp chúc mừng động, trò chơi ôn bài cho em nhỏ, hay kể lại một câu chuyện bằng hoạt hình.',
    skills: ['Tư duy logic', 'Chia nhỏ vấn đề', 'Kể chuyện'],
  },
  {
    slug: 'microbit',
    term: 1,
    track: 'stem',
    tool: 'micro:bit',
    title: 'Nhà phát minh nhí với micro:bit',
    outcome:
      'Con lập trình bo mạch micro:bit hiển thị đèn LED, đọc cảm biến ánh sáng, nhiệt độ, chuyển động và phản hồi bằng âm thanh.',
    project: 'Một thiết bị nhỏ hữu ích: xúc xắc điện tử, máy đếm bước hoặc đèn báo thông minh.',
    life: 'Đèn ngủ tự bật khi trời tối, máy đo nhiệt độ phòng học, máy đếm bước khi tập thể dục.',
    skills: ['Tư duy kỹ thuật', 'Thử và sửa lỗi', 'Quan sát'],
  },
  {
    slug: 'bloxels',
    term: 2,
    track: 'game',
    tool: 'Bloxels',
    title: 'Thiết kế game platform với Bloxels',
    outcome:
      'Con vẽ nhân vật, thiết kế màn chơi bằng khối màu, cân bằng độ khó và kể một câu chuyện qua game.',
    project: 'Một game platform nhiều màn chơi, bạn bè chơi được ngay.',
    life: 'Hiểu các trò chơi mình yêu thích được tạo ra thế nào, và biến một câu chuyện thành thế giới để bạn bè cùng chơi.',
    skills: ['Thiết kế', 'Sáng tạo', 'Nhận và dùng góp ý'],
  },
  {
    slug: 'makecode-arcade',
    term: 2,
    track: 'code',
    tool: 'MakeCode Arcade',
    title: 'Lập trình game arcade',
    outcome:
      'Con làm game arcade với sprite, va chạm, điểm số và nhiều màn; chơi trên trình duyệt hoặc máy chơi game cầm tay.',
    project: 'Một game arcade hoàn chỉnh có màn hình bắt đầu, điểm và màn kết thúc.',
    life: 'Làm trò chơi ôn từ vựng, ôn toán cho cả lớp; hiểu vì sao game hấp dẫn để chơi có chừng mực.',
    skills: ['Tư duy thuật toán', 'Gỡ lỗi', 'Kiên nhẫn'],
  },
  {
    slug: 'microbit-car',
    term: 2,
    track: 'stem',
    tool: 'micro:bit Car',
    title: 'Xe tự hành micro:bit',
    outcome: 'Con lắp ráp và lập trình xe chạy theo vạch, tránh vật cản bằng cảm biến và điều khiển từ xa.',
    project: 'Một chiếc xe dò đường tham gia “đường đua” cuối khóa.',
    life: 'Hiểu cách xe tự lái, robot giao hàng và cảm biến lùi xe hoạt động.',
    skills: ['Cảm biến & điều khiển', 'Làm việc nhóm', 'Tối ưu giải pháp'],
  },
  {
    slug: 'kodu',
    term: 3,
    track: 'game',
    tool: 'Kodu',
    title: 'Thế giới 3D với Kodu',
    outcome:
      'Con dựng thế giới 3D và lập trình nhân vật theo quy tắc “khi… thì…”, tạo luật chơi và thử thách.',
    project: 'Một game phiêu lưu 3D có nhiệm vụ và nhân vật tự hành động.',
    life: 'Mô phỏng một hệ sinh thái nhỏ, nơi cây, nước và động vật tương tác theo quy luật.',
    skills: ['Tư duy hệ thống', 'Thiết kế luật chơi', 'Sáng tạo'],
  },
  {
    slug: 'appshed',
    term: 3,
    track: 'code',
    tool: 'AppShed',
    title: 'Ứng dụng di động đầu tiên',
    outcome: 'Con thiết kế giao diện, màn hình và nút bấm, rồi chạy ứng dụng của mình trên điện thoại.',
    project: 'Một ứng dụng giải quyết vấn đề nhỏ quanh con, ví dụ nhắc lịch học hay đố vui.',
    life: 'Ứng dụng nhắc lịch học, sổ tay đọc sách, câu đố vui cho cả gia đình.',
    skills: ['Tư duy người dùng', 'Thiết kế giao diện', 'Trình bày ý tưởng'],
  },
  {
    slug: 'tinkercad',
    term: 3,
    track: 'stem',
    tool: 'TinkerCAD',
    title: 'Thiết kế 3D & mạch điện với TinkerCAD',
    outcome: 'Con dựng mô hình 3D có kích thước chính xác và mô phỏng mạch điện trước khi làm thật.',
    project: 'Một mô hình 3D sẵn sàng để in và một mạch điện mô phỏng hoạt động.',
    life: 'Thiết kế hộp bút, móc treo, đồ chơi để in 3D; lắp mạch đèn cho mô hình ngôi nhà.',
    skills: ['Đo lường & tỉ lệ', 'Tư duy kỹ thuật', 'Cẩn thận'],
  },
  {
    slug: 'unity',
    term: 4,
    track: 'game',
    tool: 'Unity',
    title: 'Làm game 3D với Unity',
    outcome:
      'Con làm quen công cụ làm game chuyên nghiệp: cảnh 3D, vật lý, camera và script điều khiển nhân vật.',
    project: 'Một game 3D mini con tự thiết kế từ đầu đến cuối.',
    life: 'Hiểu công nghệ phía sau game, phim hoạt hình 3D và thực tế ảo trong y học, kiến trúc.',
    skills: ['Tư duy dự án', 'Lập trình hướng sự kiện', 'Tự học'],
  },
  {
    slug: 'python',
    term: 4,
    track: 'code',
    tool: 'Python',
    title: 'Lập trình Python',
    outcome:
      'Con viết code bằng ngôn ngữ lập trình thật: biến, hàm, vòng lặp, danh sách và xử lý dữ liệu nhỏ.',
    project: 'Một chương trình hoàn chỉnh như trò chơi đoán số, máy tính điểm hoặc chatbot đơn giản.',
    life: 'Tính điểm trung bình, vẽ biểu đồ thời tiết, viết chatbot đơn giản; đây cũng là ngôn ngữ của AI và khoa học dữ liệu.',
    skills: ['Tư duy trừu tượng', 'Viết code sạch', 'Giải quyết vấn đề'],
  },
  {
    slug: 'vex-iq',
    term: 4,
    track: 'stem',
    tool: 'VEX IQ',
    title: 'Robot VEX IQ',
    outcome: 'Con lắp ráp robot, lập trình động cơ và cảm biến, cùng đội giải các thử thách robot.',
    project: 'Một robot hoàn thành thử thách của đội trong buổi trình diễn cuối khóa.',
    life: 'Hiểu robot trong nhà máy, kho hàng, bệnh viện; rèn chiến thuật và tinh thần đồng đội như một đội thi đấu.',
    skills: ['Kỹ thuật cơ khí', 'Chiến lược', 'Làm việc nhóm'],
  },
];

export const SYLLABUS_STEPS: SyllabusStep[] = [
  {
    label: 'Buổi 1–2',
    description: 'Làm quen công cụ, khám phá các sản phẩm mẫu, đặt câu hỏi “mình muốn làm gì?”.',
  },
  {
    label: 'Buổi 3–4',
    description: 'Học các khái niệm cốt lõi qua thử thách nhỏ; thử, sai và sửa lỗi cùng bạn.',
  },
  {
    label: 'Buổi 5–6',
    description: 'Lên ý tưởng và bắt tay làm sản phẩm cá nhân hoặc theo nhóm.',
  },
  {
    label: 'Buổi 7',
    description: 'Hoàn thiện, chơi thử chéo, nhận góp ý và cải tiến.',
  },
  {
    label: 'Buổi 8',
    description: 'Trình diễn sản phẩm trước lớp và phụ huynh; nhận nhận xét của mentor.',
  },
];

export const COURSE_FACTS: string[] = [
  'Độ tuổi: 7–14',
  '8 buổi × 90 phút / khóa',
  'Tối đa 8 bạn / lớp',
  'Thiết bị có sẵn tại lớp',
];

export const ROADMAP_NOTES = [
  {
    title: 'Không học thuộc công cụ',
    description:
      'Công cụ là phương tiện để khám phá; điều các em mang theo là cách đặt câu hỏi và tìm lời giải.',
  },
  {
    title: 'Ứng dụng quanh em',
    description:
      'Mỗi khóa đều trả lời: công nghệ này xuất hiện ở đâu trong đời sống, trong những ngành nghề nào?',
  },
  {
    title: 'Hơn cả công nghệ',
    description: 'Thầy cô quan sát và phát hiện những thế mạnh khác của các em qua trò chơi và thử thách.',
  },
] as const;

export const STARTING_POINTS: StartingPoint[] = [
  {
    icon: 'plane',
    title: 'Con chưa học lập trình',
    prefix: 'Bắt đầu từ ',
    highlight: 'Học kỳ 1 · Khám phá',
    suffix: ': Minecraft, Scratch, micro:bit. Không cần biết gõ code hay tiếng Anh.',
  },
  {
    icon: 'gamepad',
    title: 'Con đã quen Scratch',
    prefix: 'Có thể vào thẳng ',
    highlight: 'Học kỳ 2 · Sáng tạo',
    suffix: ' sau một buổi kiểm tra đầu vào ngắn.',
  },
  {
    icon: 'code',
    title: 'Con đã làm game, app hoặc robot',
    prefix: 'Mentor đánh giá sản phẩm con đã làm để xếp vào ',
    highlight: 'Học kỳ 3 hoặc 4',
    suffix: '.',
  },
];

export function getTrackNeighbors(course: Course): { prev?: Course; next?: Course } {
  const sameTrack = COURSES.filter((item) => item.track === course.track);
  const index = sameTrack.indexOf(course);
  return {
    prev: sameTrack[index - 1],
    next: sameTrack[index + 1],
  };
}

export function getRelatedInTerm(course: Course): Course[] {
  return COURSES.filter((item) => item.term === course.term && item.slug !== course.slug);
}
