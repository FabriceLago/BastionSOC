export type SocPhase = 'Fondations (Niveau 0)' | 'Analyste SOC L1' | 'Analyste SOC L2';

export type LabType =
  | 'terminal'
  | 'phishing'
  | 'siem'
  | 'edr'
  | 'incident_response'
  | 'cloud_audit'
  | 'pcap'
  | 'threat_intel';

export interface CourseSection {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  codeOrLogExample?: {
    label: string;
    content: string;
  };
  referenceTable?: {
    headers: string[];
    rows: string[][];
  };
  mentorWarning: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TerminalLabConfig {
  type: 'terminal';
  hostname: string;
  username: string;
  scenarioBrief: string;
  objectives: string[];
  availableCommandsHint: string[];
  commands: Record<string, string>;
  dynamicPatterns?: Array<{
    match: string;
    output: string;
    actionId?: string;
  }>;
  requiredActionId?: string;
  requiredActionLabel?: string;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export interface PhishingLabConfig {
  type: 'phishing';
  scenarioBrief: string;
  objectives: string[];
  email: {
    subject: string;
    fromDisplay: string;
    fromAddress: string;
    toAddress: string;
    date: string;
    replyTo: string;
    returnPath: string;
    spf: 'PASS' | 'FAIL' | 'SOFTFAIL';
    dkim: 'PASS' | 'FAIL' | 'NONE';
    dmarc: 'PASS' | 'FAIL';
    originIp: string;
    rawHeaders: string;
    bodyParagraphs: string[];
    ctaText: string;
    ctaDisplayedUrl: string;
    ctaActualUrl: string;
    attachment: {
      filename: string;
      size: string;
      sha256: string;
      vtDetections: string;
      sandboxBehavior: string;
    };
  };
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
  requiredActions: Array<{
    id: string;
    label: string;
    shouldSelect: boolean;
  }>;
}

export interface SiemLogEntry {
  id: string;
  timestamp: string;
  severity: 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  host: string;
  eventId: string;
  user: string;
  srcIp: string;
  action: string;
  details: string;
  raw: string;
  isMalicious?: boolean;
}

export interface SiemLabConfig {
  type: 'siem';
  consoleName: string;
  alertTitle: string;
  scenarioBrief: string;
  objectives: string[];
  logs: SiemLogEntry[];
  mitreOptions?: Array<{
    id: string;
    name: string;
    tactic: string;
    isCorrect: boolean;
  }>;
  verdictOptions?: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
  }>;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export interface EdrProcessNode {
  pid: number;
  ppid: number;
  name: string;
  user: string;
  integrity: 'Medium' | 'High' | 'System';
  commandLine: string;
  network?: string;
  suspicious?: boolean;
  sha256: string;
}

export interface EdrLabConfig {
  type: 'edr';
  hostname: string;
  alertTitle: string;
  scenarioBrief: string;
  objectives: string[];
  processes: EdrProcessNode[];
  encodedPayload: string;
  decodedPayload: string;
  requireHostIsolation: boolean;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export interface IrActionStep {
  id: string;
  phase: 'Identification' | 'Confinement' | 'Éradication' | 'Recouvrement' | 'Piège';
  label: string;
  description: string;
  expectedOrder?: number;
  isTrap?: boolean;
  trapFeedback?: string;
  successFeedback?: string;
}

export interface IncidentResponseLabConfig {
  type: 'incident_response';
  incidentId: string;
  title: string;
  scenarioBrief: string;
  affectedAssets: Array<{
    host: string;
    role: string;
    initialState: string;
  }>;
  objectives: string[];
  steps: IrActionStep[];
  finalQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface CloudTrailEvent {
  id: string;
  eventTime: string;
  eventName: string;
  eventSource: string;
  userIdentity: string;
  accessKeyId: string;
  sourceIPAddress: string;
  region: string;
  risk: 'NORMAL' | 'SUSPECT' | 'CRITIQUE';
  rawJson: string;
}

export interface CloudAuditLabConfig {
  type: 'cloud_audit';
  accountLabel: string;
  scenarioBrief: string;
  objectives: string[];
  events: CloudTrailEvent[];
  remediationControls: Array<{
    id: string;
    resource: string;
    currentState: string;
    actionLabel: string;
    remediatedState: string;
    required: boolean;
  }>;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export interface PcapPacket {
  no: number;
  time: string;
  src: string;
  dst: string;
  protocol: 'TCP' | 'DNS' | 'HTTP' | 'TLS' | 'ICMP';
  length: number;
  info: string;
  layers: string[];
  payloadAscii: string;
  streamId?: string;
  suspicious?: boolean;
}

export interface PcapLabConfig {
  type: 'pcap';
  captureFile: string;
  scenarioBrief: string;
  objectives: string[];
  packets: PcapPacket[];
  tcpStreams: Record<string, { title: string; content: string }>;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export interface ThreatIntelArtifact {
  indicator: string;
  kind: 'hash' | 'ip' | 'domain';
  verdict: 'MALVEILLANT' | 'SUSPECT' | 'PROPRE';
  sourceSummary: string;
  details: Array<{ label: string; value: string }>;
  pivots: string[];
}

export interface ThreatIntelLabConfig {
  type: 'threat_intel';
  caseId: string;
  initialIndicator: string;
  scenarioBrief: string;
  objectives: string[];
  artifacts: Record<string, ThreatIntelArtifact>;
  questions: Array<{
    id: string;
    label: string;
    placeholder: string;
    acceptedAnswers: string[];
    hint: string;
  }>;
}

export type LabConfig =
  | TerminalLabConfig
  | PhishingLabConfig
  | SiemLabConfig
  | EdrLabConfig
  | IncidentResponseLabConfig
  | CloudAuditLabConfig
  | PcapLabConfig
  | ThreatIntelLabConfig;

export interface SocModule {
  id: string;
  number: number;
  phase: SocPhase;
  title: string;
  subtitle: string;
  durationMinutes: number;
  skills: string[];
  mentorIntro: string;
  mentorPassDebrief: string;
  passScorePercent: number;
  sections: CourseSection[];
  theoryQuiz: QuizQuestion[];
  lab: LabConfig;
}

export type CertProvider = 'Microsoft' | 'AWS' | 'CompTIA' | 'Google Cloud' | 'OffSec' | 'EC-Council' | 'ISC2' | 'PECB';

export interface CertQuestion {
  id: string;
  domain: string;
  difficulty: 'Fondamental' | 'Intermédiaire' | 'Avancé';
  scenario?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CertificationTrack {
  id: string;
  code: string;
  title: string;
  provider: CertProvider;
  level: string;
  passingScorePercent: number;
  examDurationMinutes: number;
  description: string;
  domains: string[];
  questions: CertQuestion[];
}

export interface NightShiftAlert {
  id: string;
  ticketCode: string;
  arrivalOffsetSec: number;
  slaMinutes: number;
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  sourceTool: 'SIEM' | 'EDR' | 'SEG Email' | 'CloudTrail' | 'Entra ID';
  hostOrAccount: string;
  srcIp: string;
  rawEvidence: string;
  contextNote: string;
  correctAction: 'escalate_l2' | 'close_bp' | 'close_fp';
  explanation: string;
}

export interface DetectionChallenge {
  id: string;
  language: 'KQL' | 'SPL' | 'Sigma';
  title: string;
  mitreId: string;
  difficulty: 'SOC L1' | 'SOC L2';
  brief: string;
  starterCode: string;
  solutionExample: string;
  sampleLogs: Array<{
    id: string;
    isAttack: boolean;
    summary: string;
    fields: Record<string, string>;
  }>;
  requiredTokens: string[];
  forbiddenTokens?: string[];
  mentorFeedbackSuccess: string;
}

export interface InterviewQuestion {
  id: string;
  roleLevel: 'SOC L1' | 'SOC L2';
  category: string;
  timeLimitSec: number;
  question: string;
  followUpTrap: string;
  options: string[];
  correctIndex: number;
  recruiterRubric: string;
}

export interface FlashcardItem {
  id: string;
  deck: 'Windows Event IDs' | 'Ports & Réseau' | 'MITRE ATT&CK' | 'Cloud AWS / Azure / GCP';
  front: string;
  back: string;
  mnemonic: string;
}

export interface ModuleProgress {
  coursePassed: boolean;
  bestQuizScore: number;
  labPassed: boolean;
  completedAt?: string;
}

export interface CertAttemptRecord {
  certId: string;
  date: string;
  mode: 'entrainement' | 'examen';
  scorePercent: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  missedQuestionIds?: string[];
}

export interface IncidentTicketScenario {
  id: string;
  incidentCode: string;
  title: string;
  audience: 'Escalade SOC L2' | 'Briefing RSSI / Direction';
  rawCaseContext: string;
  rawEvidenceLines: string[];
  expectedSeverity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  expectedAssets: string[];
  expectedDefangedIocs: string[];
  requiredCriteria: Array<{
    id: string;
    label: string;
    patterns: string[];
  }>;
  modelReportMarkdown: string;
  mentorDebrief: string;
}

export interface PurpleTeamStep {
  stepNumber: number;
  stage: string;
  mitreId: string;
  mitreName: string;
  redTeamTool: string;
  redTeamCommand: string;
  redTeamIntent: string;
  blueTeamSource: string;
  blueTeamLog: string;
  sigmaRule: string;
  defenseCheckQuestion: string;
  defenseCheckOptions: string[];
  defenseCheckCorrectIndex: number;
  defenseCheckExplanation: string;
}

export interface PurpleTeamScenario {
  id: string;
  title: string;
  subtitle: string;
  targetCerts: string[];
  steps: PurpleTeamStep[];
}

export interface OscpPrivescLabData {
  id: string;
  certBadge: string;
  title: string;
  brief: string;
  hostname: string;
  username: string;
  commandsHint: string[];
  commands: Record<string, string>;
  exploitPatterns: Array<{
    match: string;
    output: string;
  }>;
  expectedFlag: string;
  expectedVector: string[];
  remediationQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface CehNmapLabData {
  id: string;
  certBadge: string;
  title: string;
  brief: string;
  scanCommand: string;
  rawNmapOutput: string;
  findings: Array<{
    id: string;
    portLabel: string;
    service: string;
    correctRisk: 'CRITIQUE' | 'MOYEN' | 'FAIBLE';
    rationale: string;
  }>;
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface IsoAuditLabData {
  id: string;
  certBadge: string;
  title: string;
  brief: string;
  organizationContext: string;
  auditItems: Array<{
    id: string;
    title: string;
    evidence: string;
    referenceControl: string;
    expectedVerdict: 'NC Majeure' | 'NC Mineure' | 'Observation' | 'Conforme';
    explanation: string;
  }>;
}

export interface ThreatHuntLog {
  id: string;
  timestamp: string;
  source: 'Sysmon' | 'DNS' | 'Proxy' | 'Auth' | 'CloudTrail';
  host: string;
  user: string;
  summary: string;
  raw: string;
  isMalicious?: boolean;
}

export interface ThreatHuntScenario {
  id: string;
  title: string;
  difficulty: 'SOC L1/L2' | 'SOC L2';
  timeframe: string;
  brief: string;
  hypotheses: Array<{
    id: string;
    mitreId: string;
    title: string;
    description: string;
    isCorrect: boolean;
  }>;
  logs: ThreatHuntLog[];
  expectedHost: string;
  expectedIndicators: string[];
  mentorDebrief: string;
}

export interface OpsProgress {
  bestShiftScore: number | null;
  shiftsCompleted: number;
  passedDetectionIds: string[];
  bestInterviewScore: number | null;
  interviewsCompleted: number;
  masteredFlashcardIds: string[];
  missedCertQuestionIds: string[];
  passedTicketIds: string[];
  completedPurpleIds: string[];
  passedCertLabIds: string[];
  passedHuntIds: string[];
}

export interface TraineeProgress {
  modules: Record<string, ModuleProgress>;
  certAttempts: CertAttemptRecord[];
  ops?: OpsProgress;
}

