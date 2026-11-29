import assert from "node:assert/strict";
import { SEED_STUDENTS } from "../../data/seed-classroom";
import {
  applySessionObservation,
  computeClassroomAggregates,
  formatObservationRatio,
  getExplorationOpportunity,
  getParticipationRate,
  getTopObservedDomains,
} from "../scoring-engine";

// 1. Multi-student whole-class session observation updates ONLY selected students
const { updatedStudents, record } = applySessionObservation(SEED_STUDENTS, {
  selectedStudentIds: ["ali", "defne"],
  isWholeClass: true,
  activityId: "mesenin-ritim-atolyesi",
  activityTitle: "Meşe'nin Ritim Atölyesi",
  domain: "musical",
  secondaryDomain: "kinesthetic",
  engagementLevel: "high_engagement",
  tags: ["Ritmi tekrar etti", "Ritimle beden eşliği"],
  note: "Tüm sınıf alkış ritmine eşlik ederken Ali ve Defne yeni ritim önerdi.",
});

const aliBefore = SEED_STUDENTS.find((s) => s.id === "ali")!;
const aliAfter = updatedStudents.find((s) => s.id === "ali")!;
const keremBefore = SEED_STUDENTS.find((s) => s.id === "kerem")!;
const keremAfter = updatedStudents.find((s) => s.id === "kerem")!;

assert.equal(
  aliAfter.metrics.musical.engagedCount,
  aliBefore.metrics.musical.engagedCount + 1,
  "Selected student's engagedCount must increment by 1"
);
assert.equal(
  aliAfter.metrics.musical.observedSessions,
  aliBefore.metrics.musical.observedSessions + 1,
  "Selected student's observedSessions must increment by 1"
);
assert.deepEqual(
  keremAfter.metrics,
  keremBefore.metrics,
  "Unselected student must NOT be penalized or modified"
);
assert.equal(record.studentIds.length, 2);

// 2. Unobserved domains return null (never labeled as low score)
assert.equal(
  getParticipationRate(keremAfter.metrics.musical),
  null,
  "Unobserved domain rate must be null"
);
assert.equal(
  formatObservationRatio(keremAfter.metrics.musical),
  "Henüz gözlenmedi"
);

// 3. Top observed & exploration opportunity
const top2 = getTopObservedDomains(aliAfter.metrics, 2);
assert.equal(top2.length, 2);
const explore = getExplorationOpportunity(keremAfter.metrics);
assert.equal(explore, "musical", "Unobserved domain should be suggested as exploration opportunity");

// 4. Classroom aggregates cover all 8 domains
const aggregates = computeClassroomAggregates(updatedStudents);
assert.equal(aggregates.length, 8);

console.log("✅ All evidence-based observation engine tests passed!");
