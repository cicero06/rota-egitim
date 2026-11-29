"use client";

import { useCallback, useEffect, useState } from "react";
import { StudentProfile } from "@/types/mese";
import { loadStudents, saveStudents } from "@/lib/storage";

/** Loads the demo classroom from localStorage and keeps it in sync on updates. */
export function useStudents() {
  const [students, setStudents] = useState<StudentProfile[]>([]);

  useEffect(() => {
    setStudents(loadStudents());
  }, []);

  const updateStudent = useCallback((updated: StudentProfile) => {
    setStudents((prev) => {
      const next = prev.map((s) => (s.id === updated.id ? updated : s));
      saveStudents(next);
      return next;
    });
  }, []);

  const reload = useCallback(() => setStudents(loadStudents()), []);

  return { students, updateStudent, reload };
}
