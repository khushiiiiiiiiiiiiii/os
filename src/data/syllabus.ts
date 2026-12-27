import { SYLLABUS_PART_1 } from './syllabusPart1';
import { SYLLABUS_PART_2 } from './syllabusPart2';
import { Lesson, SyllabusModule } from '../types';

export const SYLLABUS_MODULES: SyllabusModule[] = [
  ...SYLLABUS_PART_1,
  ...SYLLABUS_PART_2,
];

export const ALL_LESSONS: Lesson[] = SYLLABUS_MODULES.flatMap((m) => m.lessons);

export function findLessonById(lessonId: string): { module: SyllabusModule; lesson: Lesson } | undefined {
  for (const mod of SYLLABUS_MODULES) {
    const found = mod.lessons.find((l) => l.id === lessonId);
    if (found) return { module: mod, lesson: found };
  }
  return undefined;
}

export function getModuleById(moduleId: string): SyllabusModule | undefined {
  return SYLLABUS_MODULES.find((m) => m.id === moduleId);
}
