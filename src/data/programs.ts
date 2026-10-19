export interface TopicInfo {
  key: 'game' | 'coding' | 'stem';
  name: string;
}

export interface ModuleCourse {
  id: number;
  name: string;
  topic: TopicInfo['name'];
}

export type SemesterVariant = 'violet' | 'white' | 'lime';

export interface SemesterModule {
  index: number;
  numberLabel: string;
  termLabel: string;
  name: string;
  variant: SemesterVariant;
  courses: ModuleCourse[];
  countLabel: string;
}

export const topics: TopicInfo[] = [
  { key: 'game', name: 'Thiết kế trò chơi' },
  { key: 'coding', name: 'Lập trình' },
  { key: 'stem', name: 'Phần cứng / STEM' },
];

const rawModules: Array<{ name: string; variant: SemesterVariant; courses: string[] }> = [
  { name: 'Khám phá', variant: 'violet', courses: ['Minecraft', 'Scratch', 'Micro:bit'] },
  { name: 'Sáng tạo', variant: 'white', courses: ['Bloxels', 'MakeCode Arcade', 'Micro:bit Car'] },
  { name: 'Ứng dụng', variant: 'white', courses: ['Kodu', 'AppShed', 'TinkerCAD'] },
  { name: 'Nâng cao', variant: 'lime', courses: ['Unity', 'Python', 'VEX IQ'] },
];

export const semesterModules: SemesterModule[] = rawModules.map((mod, modIndex) => ({
  index: modIndex + 1,
  numberLabel: String(modIndex + 1).padStart(2, '0'),
  termLabel: `HỌC KỲ ${modIndex + 1}`,
  name: mod.name,
  variant: mod.variant,
  countLabel: '3 KHÓA HỌC / HỌC KỲ',
  courses: mod.courses.map((courseName, topicIndex) => ({
    id: modIndex * 3 + topicIndex + 1,
    name: courseName,
    topic: topics[topicIndex].name,
  })),
}));
