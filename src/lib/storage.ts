import { SEED_STUDENTS } from "@/data/seed-classroom";
import { StudentProfile } from "@/types/mese";

const STORAGE_KEY = "mese_classroom_students_v3";

export function loadStudents(): StudentProfile[] {
  if (typeof window === "undefined") return SEED_STUDENTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STUDENTS));
      return SEED_STUDENTS;
    }
    const parsed = JSON.parse(raw) as StudentProfile[];
    if (
      !Array.isArray(parsed) ||
      parsed.length === 0 ||
      !("metrics" in parsed[0])
    ) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STUDENTS));
      return SEED_STUDENTS;
    }
    return parsed;
  } catch {
    return SEED_STUDENTS;
  }
}

export function saveStudents(students: StudentProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function resetClassroomData(): StudentProfile[] {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STUDENTS));
  }
  return SEED_STUDENTS;
}
