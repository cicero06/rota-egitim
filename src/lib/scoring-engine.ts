import { DOMAIN_ORDER, LEARNING_DOMAINS } from "@/data/intelligences";
import {
  DomainMetricsMap,
  DomainObservationMetric,
  EngagementLevel,
  LearningDomainId,
  ObservationRecord,
  StudentProfile,
} from "@/types/mese";

/**
 * Returns transparent participation ratio (0–100) ONLY when observedSessions > 0.
 * Returns null if unobserved, so unobserved domains are never mislabeled as "low".
 */
export function getParticipationRate(metric: DomainObservationMetric): number | null {
  if (!metric || metric.observedSessions <= 0) return null;
  return Math.round((metric.engagedCount / metric.observedSessions) * 100);
}

export function formatObservationRatio(metric: DomainObservationMetric): string {
  if (!metric || metric.observedSessions <= 0) return "Henüz gözlenmedi";
  return `${metric.engagedCount}/${metric.observedSessions} etkinlik`;
}

/**
 * Records a whole-class session observation for 1..N selected focus students in a single click.
 * Unselected students are untouched (never penalized).
 */
export function applySessionObservation(
  students: StudentProfile[],
  input: {
    selectedStudentIds: string[];
    isWholeClass: boolean;
    activityId: string;
    activityTitle: string;
    domain: LearningDomainId;
    secondaryDomain?: LearningDomainId;
    engagementLevel: EngagementLevel;
    tags: string[];
    note: string;
  }
): { updatedStudents: StudentProfile[]; record: ObservationRecord } {
  const targetIds = new Set(input.selectedStudentIds);
  const selectedNames = students
    .filter((s) => targetIds.has(s.id))
    .map((s) => s.name);

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  const record: ObservationRecord = {
    id: `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentIds: input.selectedStudentIds,
    studentNames: selectedNames,
    isWholeClass: input.isWholeClass,
    activityId: input.activityId,
    activityTitle: input.activityTitle,
    domain: input.domain,
    secondaryDomain: input.secondaryDomain,
    engagementLevel: input.engagementLevel,
    tags: input.tags,
    note: input.note,
    timestamp: `Bugün ${timeStr}`,
  };

  const countsAsEngaged =
    input.engagementLevel === "high_engagement" ||
    input.engagementLevel === "participated";

  const updatedStudents = students.map((student) => {
    if (!targetIds.has(student.id)) return student;

    const currentPrimary = student.metrics[input.domain];
    const nextMetrics: DomainMetricsMap = {
      ...student.metrics,
      [input.domain]: {
        engagedCount: currentPrimary.engagedCount + (countsAsEngaged ? 1 : 0),
        observedSessions: currentPrimary.observedSessions + 1,
      },
    };

    if (input.secondaryDomain && input.secondaryDomain !== input.domain) {
      const currentSec = student.metrics[input.secondaryDomain];
      nextMetrics[input.secondaryDomain] = {
        engagedCount:
          currentSec.engagedCount +
          (input.engagementLevel === "high_engagement" ? 1 : 0),
        observedSessions: currentSec.observedSessions + 1,
      };
    }

    const topObserved = getTopObservedDomains(nextMetrics, 2);
    const topLabels = topObserved
      .map((id) => LEARNING_DOMAINS[id].shortLabel)
      .join(" ve ");
    const tagText =
      input.tags.length > 0 ? ` (${input.tags.slice(0, 2).join(", ")})` : "";

    const updatedSummary =
      input.note.trim().length > 6
        ? `${student.name}, "${input.activityTitle}" sınıf etkinliğinde ${LEARNING_DOMAINS[input.domain].label.toLowerCase()} alanında gözlemlendi${tagText}. Öğretmen notu: ${input.note.trim()}`
        : `${student.name}, "${input.activityTitle}" sınıf etkinliğinde ${LEARNING_DOMAINS[input.domain].label.toLowerCase()} alanında aktif katılım gösterdi${tagText}. Güncel gözlemlerde ${topLabels} alanlarına ilgi öne çıkıyor.`;

    return {
      ...student,
      metrics: nextMetrics,
      recentObservations: [record, ...student.recentObservations].slice(0, 12),
      latestSummary: updatedSummary,
    };
  });

  return { updatedStudents, record };
}

/**
 * Returns top observed interest/engagement domains (only among domains with >= 1 observation).
 */
export function getTopObservedDomains(
  metrics: DomainMetricsMap,
  count = 2
): LearningDomainId[] {
  return [...DOMAIN_ORDER]
    .filter((id) => metrics[id].observedSessions > 0)
    .sort((a, b) => {
      const rateA = metrics[a].engagedCount / metrics[a].observedSessions;
      const rateB = metrics[b].engagedCount / metrics[b].observedSessions;
      if (rateB !== rateA) return rateB - rateA;
      return metrics[b].engagedCount - metrics[a].engagedCount;
    })
    .slice(0, count);
}

/**
 * Returns a domain with fewest observations (or lowest participation) as a gentle "exploration opportunity".
 */
export function getExplorationOpportunity(
  metrics: DomainMetricsMap
): LearningDomainId {
  const unobserved = DOMAIN_ORDER.find((id) => metrics[id].observedSessions === 0);
  if (unobserved) return unobserved;

  return [...DOMAIN_ORDER].sort((a, b) => {
    const rateA = metrics[a].engagedCount / metrics[a].observedSessions;
    const rateB = metrics[b].engagedCount / metrics[b].observedSessions;
    return rateA - rateB;
  })[0];
}

export interface ClassroomDomainAggregate {
  id: LearningDomainId;
  observedStudentsCount: number;
  highEngagementStudentsCount: number;
  averageParticipationRate: number | null;
  studentDistribution: { name: string; engaged: number; total: number }[];
}

export function computeClassroomAggregates(
  students: StudentProfile[]
): ClassroomDomainAggregate[] {
  if (students.length === 0) return [];

  return DOMAIN_ORDER.map((id) => {
    const observedStudents = students.filter(
      (s) => s.metrics[id].observedSessions > 0
    );
    const rates = observedStudents.map(
      (s) => (s.metrics[id].engagedCount / s.metrics[id].observedSessions) * 100
    );
    const avg =
      rates.length > 0
        ? Math.round(rates.reduce((sum, r) => sum + r, 0) / rates.length)
        : null;
    const highCount = observedStudents.filter(
      (s) => s.metrics[id].engagedCount / s.metrics[id].observedSessions >= 0.75
    ).length;

    return {
      id,
      observedStudentsCount: observedStudents.length,
      highEngagementStudentsCount: highCount,
      averageParticipationRate: avg,
      studentDistribution: students.map((s) => ({
        name: s.name,
        engaged: s.metrics[id].engagedCount,
        total: s.metrics[id].observedSessions,
      })),
    };
  });
}
