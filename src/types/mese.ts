export type LearningDomainId =
  | "verbal"
  | "logical"
  | "visual"
  | "kinesthetic"
  | "musical"
  | "interpersonal"
  | "intrapersonal"
  | "naturalistic";

export type AgeStage = "preschool" | "primary" | "middle_plus";

export type ModalityType = "visual" | "auditory" | "kinesthetic" | "story";

export type EngagementLevel = "exploring" | "participated" | "high_engagement";

export interface DomainObservationMetric {
  /** Number of sessions where voluntary active/high engagement was observed */
  engagedCount: number;
  /** Total sessions where this domain was observed for the student */
  observedSessions: number;
}

export type DomainMetricsMap = Record<LearningDomainId, DomainObservationMetric>;

export interface LearningDomainMeta {
  id: LearningDomainId;
  label: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  color: string;
  bgSoft: string;
  borderColor: string;
  emoji: string;
  socraticBridgeHint: string;
  quickObservationTags: string[];
}

export interface ActivityBranch {
  id: string;
  label: string;
  emoji: string;
  focusDomain: LearningDomainId;
  secondaryDomain?: LearningDomainId;
  socraticQuestion: string;
  classroomActionStep: string;
  teacherCue: string;
}

export interface ClassroomActivity {
  id: string;
  title: string;
  subtitle: string;
  primaryDomain: LearningDomainId;
  coveredDomains: LearningDomainId[];
  modality: ModalityType;
  modalityLabel: string;
  sceneTheme: string;
  bgGradient: string;
  learningGoal: string;
  mesePrompt: string;
  teacherGuide: string;
  stimulusVisual: {
    mainEmoji: string;
    secondaryEmojis: string[];
    rhythmPattern?: string[];
    matchingPairs?: { item: string; habitat: string }[];
  };
  branches: ActivityBranch[];
}

export interface ObservationRecord {
  id: string;
  studentIds: string[];
  studentNames: string[];
  isWholeClass: boolean;
  activityId: string;
  activityTitle: string;
  domain: LearningDomainId;
  secondaryDomain?: LearningDomainId;
  engagementLevel: EngagementLevel;
  tags: string[];
  note: string;
  timestamp: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  age: number;
  ageStage: AgeStage;
  avatarEmoji: string;
  avatarBg: string;
  parentName: string;
  metrics: DomainMetricsMap;
  previousWeekMetrics: DomainMetricsMap;
  recentObservations: ObservationRecord[];
  latestSummary: string;
}

export interface HomeGame {
  id: string;
  title: string;
  domain: LearningDomainId;
  duration: string;
  emoji: string;
  description: string;
  materials: string;
  whySuggested: string;
}

export interface SocraticMessage {
  role: "mese" | "student";
  content: string;
  pedagogicalReason?: string;
  bridgedDomain?: LearningDomainId;
  classroomFollowUp?: string;
  timestamp: string;
}
