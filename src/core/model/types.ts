/** Shared domain vocabulary used by Guard core and its adapters. */
export const GUARD_SEVERITIES = ['error', 'warning', 'info'] as const;
export type GuardSeverity = (typeof GUARD_SEVERITIES)[number];

export const GUARD_RULE_KINDS = ['forbidden-import', 'client-forbidden-import'] as const;
export type GuardRuleKind = (typeof GUARD_RULE_KINDS)[number];

export const GUARD_RULE_STATUSES = ['active', 'proposed'] as const;
export type GuardRuleStatus = (typeof GUARD_RULE_STATUSES)[number];

export const GUARD_CONTRACT_KINDS = [
  'guidance',
  'import-boundary',
  'required-call',
  'package-boundary',
] as const;
export type GuardContractKind = (typeof GUARD_CONTRACT_KINDS)[number];

export const GUARD_BUDGET_METRICS = ['lines', 'bytes', 'imports'] as const;
export type GuardBudgetMetric = (typeof GUARD_BUDGET_METRICS)[number];

export const GUARD_TOOL_MODES = ['auto', 'on', 'off'] as const;
export type GuardToolMode = (typeof GUARD_TOOL_MODES)[number];

export const GUARD_ADAPTER_NAMES = [
  'dependency-graph',
  'security',
  'dependency-hygiene',
  'sast',
  'secret-scanning',
  'dependency-audit',
] as const;
export type GuardAdapterName = (typeof GUARD_ADAPTER_NAMES)[number];

export const PROJECT_CHECKS = ['lint', 'typecheck', 'test', 'build'] as const;
export type ProjectCheck = (typeof PROJECT_CHECKS)[number];

export const GUARD_REQUIRED_STAGES = [
  'runtime',
  'project-checks',
  'adapters',
  'architecture-policy',
  'policy-surface',
  'ci-integrity',
  'verification-scope',
] as const;
export type GuardRequiredStage = (typeof GUARD_REQUIRED_STAGES)[number];

export const GUARD_CONFIDENCE_LEVELS = ['high', 'medium', 'low'] as const;
export type GuardConfidence = (typeof GUARD_CONFIDENCE_LEVELS)[number];

export const GUARD_APPROVAL_MODES = ['local', 'protected'] as const;
export type GuardApprovalMode = (typeof GUARD_APPROVAL_MODES)[number];
