import { SOC_CURRICULUM } from '../data/curriculum';
import { CERTIFICATION_TRACKS } from '../data/certifications';
import { DETECTION_CHALLENGES, FLASHCARD_DECK } from '../data/socOpsData';
import {
  INCIDENT_TICKET_SCENARIOS,
  PURPLE_TEAM_SCENARIOS,
  OSCP_PRIVESC_LAB,
  CEH_NMAP_LAB,
  ISO_AUDIT_LAB,
  THREAT_HUNT_SCENARIOS
} from '../data/advancedSocData';
import { CertAttemptRecord, ModuleProgress, OpsProgress, TraineeProgress } from '../types/soc';

export const STORAGE_KEY = 'bastion_soc_progress_v1';
const STORAGE_SCHEMA_VERSION = 2;
const MAX_CERT_ATTEMPTS = 100;
const MAX_RAW_STORAGE_BYTES = 200_000;

export const DEFAULT_OPS: OpsProgress = {
  bestShiftScore: null,
  shiftsCompleted: 0,
  passedDetectionIds: [],
  bestInterviewScore: null,
  interviewsCompleted: 0,
  masteredFlashcardIds: [],
  missedCertQuestionIds: [],
  passedTicketIds: [],
  completedPurpleIds: [],
  passedCertLabIds: [],
  passedHuntIds: []
};

export const DEFAULT_PROGRESS: TraineeProgress = {
  modules: {},
  certAttempts: [],
  ops: DEFAULT_OPS
};

const VALID_MODULE_IDS = new Set(SOC_CURRICULUM.map((m) => m.id));
const VALID_CERT_IDS = new Set(CERTIFICATION_TRACKS.map((c) => c.id));
const VALID_CERT_QUESTION_IDS = new Set(
  CERTIFICATION_TRACKS.flatMap((c) => c.questions.map((q) => q.id))
);
const VALID_DETECTION_IDS = new Set(DETECTION_CHALLENGES.map((d) => d.id));
const VALID_FLASHCARD_IDS = new Set([
  ...FLASHCARD_DECK.map((f) => f.id),
  ...Array.from(VALID_CERT_QUESTION_IDS, (qId) => `err-${qId}`)
]);
const VALID_TICKET_IDS = new Set(INCIDENT_TICKET_SCENARIOS.map((t) => t.id));
const VALID_PURPLE_IDS = new Set(PURPLE_TEAM_SCENARIOS.map((p) => p.id));
const VALID_CERT_LAB_IDS = new Set([OSCP_PRIVESC_LAB.id, CEH_NMAP_LAB.id, ISO_AUDIT_LAB.id]);
const VALID_HUNT_IDS = new Set(THREAT_HUNT_SCENARIOS.map((h) => h.id));

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function clampPercent(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function clampNonNegativeInt(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.floor(value)));
}

function sanitizeShortString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, allowlist: Set<string>, maxItems = 500): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && allowlist.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
      if (result.length >= maxItems) break;
    }
  }
  return result;
}

/**
 * Deterministic lightweight FNV-1a integrity fingerprint to detect
 * accidental storage corruption or raw localStorage payload edits.
 */
function computeFingerprint(payload: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function sanitizeModules(rawModules: unknown): Record<string, ModuleProgress> {
  const clean: Record<string, ModuleProgress> = {};
  if (!isPlainRecord(rawModules)) return clean;

  // Enforce strict sequential progression invariant:
  // Module i can only retain progress if all prior modules 0..i-1 are fully passed.
  let previousFullyCompleted = true;

  for (const mod of SOC_CURRICULUM) {
    if (!previousFullyCompleted) break;
    if (
      FORBIDDEN_KEYS.has(mod.id) ||
      !VALID_MODULE_IDS.has(mod.id) ||
      !Object.prototype.hasOwnProperty.call(rawModules, mod.id)
    ) {
      previousFullyCompleted = false;
      continue;
    }

    const entry = rawModules[mod.id];
    if (!isPlainRecord(entry)) {
      previousFullyCompleted = false;
      continue;
    }

    const coursePassed = entry.coursePassed === true;
    const labPassed = coursePassed && entry.labPassed === true;
    const bestQuizScore = clampPercent(entry.bestQuizScore);
    const completedAt =
      typeof entry.completedAt === 'string' && !Number.isNaN(Date.parse(entry.completedAt))
        ? sanitizeShortString(entry.completedAt, 40)
        : undefined;

    clean[mod.id] = {
      coursePassed,
      bestQuizScore,
      labPassed,
      ...(completedAt ? { completedAt } : {})
    };

    previousFullyCompleted = coursePassed && labPassed;
  }

  return clean;
}

function sanitizeCertAttempts(rawAttempts: unknown): CertAttemptRecord[] {
  if (!Array.isArray(rawAttempts)) return [];
  const clean: CertAttemptRecord[] = [];

  for (const item of rawAttempts) {
    if (clean.length >= MAX_CERT_ATTEMPTS) break;
    if (!isPlainRecord(item)) continue;

    const certId = typeof item.certId === 'string' ? item.certId : '';
    if (!VALID_CERT_IDS.has(certId)) continue;

    const mode = item.mode === 'examen' || item.mode === 'entrainement' ? item.mode : 'examen';
    const totalCount = Math.max(1, clampNonNegativeInt(item.totalCount, 200));
    const correctCount = clampNonNegativeInt(item.correctCount, totalCount);
    const scorePercent = clampPercent(item.scorePercent);
    const passed = item.passed === true;
    const date = sanitizeShortString(item.date, 40) || '—';
    const missedQuestionIds = sanitizeStringArray(item.missedQuestionIds, VALID_CERT_QUESTION_IDS, 200);

    clean.push({
      certId,
      date,
      mode,
      scorePercent,
      passed,
      correctCount,
      totalCount,
      missedQuestionIds
    });
  }

  return clean;
}

function sanitizeOps(rawOps: unknown): OpsProgress {
  if (!isPlainRecord(rawOps)) return { ...DEFAULT_OPS };

  return {
    bestShiftScore:
      rawOps.bestShiftScore === null || rawOps.bestShiftScore === undefined
        ? null
        : clampPercent(rawOps.bestShiftScore),
    shiftsCompleted: clampNonNegativeInt(rawOps.shiftsCompleted, 10_000),
    passedDetectionIds: sanitizeStringArray(rawOps.passedDetectionIds, VALID_DETECTION_IDS, 100),
    bestInterviewScore:
      rawOps.bestInterviewScore === null || rawOps.bestInterviewScore === undefined
        ? null
        : clampPercent(rawOps.bestInterviewScore),
    interviewsCompleted: clampNonNegativeInt(rawOps.interviewsCompleted, 10_000),
    masteredFlashcardIds: sanitizeStringArray(rawOps.masteredFlashcardIds, VALID_FLASHCARD_IDS, 1000),
    missedCertQuestionIds: sanitizeStringArray(
      rawOps.missedCertQuestionIds,
      VALID_CERT_QUESTION_IDS,
      500
    ),
    passedTicketIds: sanitizeStringArray(rawOps.passedTicketIds, VALID_TICKET_IDS, 100),
    completedPurpleIds: sanitizeStringArray(rawOps.completedPurpleIds, VALID_PURPLE_IDS, 100),
    passedCertLabIds: sanitizeStringArray(rawOps.passedCertLabIds, VALID_CERT_LAB_IDS, 100),
    passedHuntIds: sanitizeStringArray(rawOps.passedHuntIds, VALID_HUNT_IDS, 100)
  };
}

export function sanitizeProgress(raw: unknown): TraineeProgress {
  if (!isPlainRecord(raw)) return DEFAULT_PROGRESS;
  return {
    modules: sanitizeModules(raw.modules),
    certAttempts: sanitizeCertAttempts(raw.certAttempts),
    ops: sanitizeOps(raw.ops)
  };
}

export function loadSafeProgress(): TraineeProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_RAW_STORAGE_BYTES) {
      return DEFAULT_PROGRESS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      return DEFAULT_PROGRESS;
    }

    // Versioned envelope with integrity check
    if (parsed.v === STORAGE_SCHEMA_VERSION && isPlainRecord(parsed.data)) {
      const serializedData = JSON.stringify(parsed.data);
      const expectedFp = computeFingerprint(serializedData);
      if (typeof parsed.fp === 'string' && parsed.fp === expectedFp) {
        return sanitizeProgress(parsed.data);
      }
      // Checksum mismatch indicates corruption or manual tampering: sanitize strictly
      return sanitizeProgress(parsed.data);
    }

    // Backwards-compatible migration from legacy v1 payloads (strictly validated)
    return sanitizeProgress(parsed);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveSafeProgress(progress: TraineeProgress): void {
  try {
    const clean = sanitizeProgress(progress);
    const serializedData = JSON.stringify(clean);
    const envelope = {
      v: STORAGE_SCHEMA_VERSION,
      fp: computeFingerprint(serializedData),
      data: clean
    };
    const finalPayload = JSON.stringify(envelope);
    if (finalPayload.length <= MAX_RAW_STORAGE_BYTES) {
      window.localStorage.setItem(STORAGE_KEY, finalPayload);
    }
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

export function clearSafeProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
