import { z } from 'zod';
import {
  GUARD_ADAPTER_NAMES,
  GUARD_APPROVAL_MODES,
  GUARD_BUDGET_METRICS,
  GUARD_CONFIDENCE_LEVELS,
  GUARD_CONTRACT_KINDS,
  GUARD_REQUIRED_STAGES,
  GUARD_RULE_KINDS,
  GUARD_RULE_STATUSES,
  GUARD_SEVERITIES,
  GUARD_TOOL_MODES,
  PROJECT_CHECKS,
} from '../model/types.js';

const severity = z.enum(GUARD_SEVERITIES);
const status = z.enum(GUARD_RULE_STATUSES);

export const guardWaiverSchema = z.object({
  id: z.string().trim().min(1),
  fingerprint: z.string().trim().min(1),
  ruleId: z.string().trim().min(1),
  owner: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  createdAt: z.iso.datetime({ offset: true }),
  expiresAt: z.iso.datetime({ offset: true }),
  issue: z.url().optional(),
  approvedBy: z.string().trim().min(1).optional(),
});

export const guardWaiverDecisionSchema = z.object({
  at: z.iso.datetime({ offset: true }),
  action: z.enum(['add', 'renew', 'remove']),
  waiverId: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  actor: z.string().trim().min(1).optional(),
});

export const guardWaiverPolicySchema = z
  .object({
    warningDays: z.number().int().min(0).max(3650),
    maxDays: z.number().int().positive().max(3650).optional(),
  })
  .refine((policy) => policy.maxDays === undefined || policy.maxDays >= policy.warningDays, {
    message: 'waiverPolicy.maxDays must be greater than or equal to warningDays',
    path: ['maxDays'],
  });

export const guardWaiversFileSchema = z.object({
  version: z.literal(1),
  waivers: z.array(guardWaiverSchema),
  decisions: z.array(guardWaiverDecisionSchema),
});

export const guardBudgetSchema = z.object({
  id: z.string().trim().min(1),
  description: z.string().trim().min(1),
  metric: z.enum(GUARD_BUDGET_METRICS),
  scope: z.array(z.string().trim().min(1)).min(1),
  limit: z.number().int().positive(),
  severity,
  reason: z.string().trim().min(1),
  status: status.optional(),
  evidence: z.array(z.string()).optional(),
});

export const guardRuleSchema = z.object({
  id: z.string().trim().min(1),
  description: z.string().trim().min(1),
  severity,
  kind: z.enum(GUARD_RULE_KINDS),
  patterns: z.array(z.string().trim().min(1)).min(1),
  files: z.array(z.string().trim().min(1)).optional(),
  status: status.optional(),
  confidence: z.enum(GUARD_CONFIDENCE_LEVELS).optional(),
  evidence: z.array(z.string()).optional(),
});

export const guardContractSchema = z.object({
  id: z.string().trim().min(1),
  statement: z.string().trim().min(1),
  kind: z.enum(GUARD_CONTRACT_KINDS).optional(),
  severity: severity.optional(),
  scope: z.array(z.string().trim().min(1)).optional(),
  entrypoints: z.array(z.string().trim().min(1)).optional(),
  exclude: z.array(z.string().trim().min(1)).optional(),
  guidance: z.array(z.string().trim().min(1)).optional(),
  references: z.array(z.string().trim().min(1)).optional(),
  mustImport: z.array(z.string().trim().min(1)).optional(),
  mustNotImport: z.array(z.string().trim().min(1)).optional(),
  mustCall: z.array(z.string().trim().min(1)).optional(),
  fromPackages: z.array(z.string().trim().min(1)).optional(),
  mustNotImportPackages: z.array(z.string().trim().min(1)).optional(),
  status: status.optional(),
  confidence: z.enum(GUARD_CONFIDENCE_LEVELS).optional(),
  evidence: z.array(z.string()).optional(),
});

export const guardApprovalPolicySchema = z.object({
  mode: z.enum(GUARD_APPROVAL_MODES),
  allowMcpApproval: z.boolean(),
  requireDistinctActor: z.boolean(),
});

export const guardPolicySurfacePolicySchema = z.object({
  paths: z
    .array(
      z.object({
        pattern: z
          .string()
          .trim()
          .min(1)
          .refine(
            (path) =>
              !path.startsWith('/') && !path.includes('\\') && !path.split('/').includes('..'),
            'policySurface paths must be repository-relative without parent traversal',
          ),
        kind: z.enum([
          'ci-workflow',
          'guard-policy',
          'ownership',
          'dependency-input',
          'tool-config',
          'ignore-config',
          'suppression-source',
          'custom',
        ]),
        severity: z.enum(['warning', 'error']).default('error'),
      }),
    )
    .default([]),
});

export const guardGitHubActionsPolicySchema = z.object({
  workflows: z
    .array(
      z.object({
        path: z
          .string()
          .trim()
          .min(1)
          .refine(
            (path) =>
              !path.startsWith('/') && !path.includes('\\') && !path.split('/').includes('..'),
            'GitHub Actions workflow paths must be repository-relative without parent traversal',
          ),
        job: z.string().trim().min(1),
        requiredRunIncludes: z.array(z.string().trim().min(1)).min(1),
        requiredNeeds: z.array(z.string().trim().min(1)).optional(),
        requirePullRequest: z.boolean().default(true),
        requireUnfilteredPullRequest: z.boolean().default(true),
        requireUnconditionalJob: z.boolean().default(true),
        requireFullShaActions: z.boolean().default(true),
        disallowContinueOnError: z.boolean().default(true),
        maxPermissions: z
          .record(z.string().trim().min(1), z.enum(['none', 'read', 'write']))
          .optional(),
      }),
    )
    .min(1),
});

export const guardConfigSchema = z.object({
  version: z.literal(1),
  revision: z.number().int().nonnegative().optional(),
  contentFingerprint: z.string().optional(),
  rules: z.array(guardRuleSchema),
  contracts: z.array(guardContractSchema).optional(),
  budgets: z.array(guardBudgetSchema).optional(),
  approval: guardApprovalPolicySchema.optional(),
  waiverPolicy: guardWaiverPolicySchema.optional(),
  protectedPaths: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .refine(
          (path) =>
            !path.startsWith('/') && !path.includes('\\') && !path.split('/').includes('..'),
          'protectedPaths entries must be repository-relative paths without parent traversal',
        ),
    )
    .optional(),
  policySurface: guardPolicySurfacePolicySchema.optional(),
  githubActions: guardGitHubActionsPolicySchema.optional(),
});

export const guardContractsFileSchema = z.object({
  version: z.literal(1),
  contracts: z.array(guardContractSchema),
});

export const guardProposalDecisionSchema = z
  .object({
    decisionId: z.string().trim().min(1).optional(),
    id: z.string().trim().min(1),
    type: z.enum(['rule', 'contract']),
    decision: z.enum(['approved', 'rejected']),
    decidedAt: z.string(),
    proposalId: z.string().optional(),
    proposalFingerprint: z.string().optional(),
    revision: z.number().optional(),
    source: z.enum(['cli', 'mcp', 'external']).optional(),
    proposalAuthor: z.string().trim().min(1).optional(),
    actor: z.string().trim().min(1).optional(),
    commit: z.string().trim().min(1).optional(),
    policyFingerprint: z.string().trim().min(1).optional(),
    policyRevision: z.number().int().nonnegative().optional(),
  })
  .superRefine((decision, context) => {
    if (decision.policyFingerprint !== undefined && decision.decision !== 'approved') {
      context.addIssue({
        code: 'custom',
        message: 'policyFingerprint is only valid for approved decisions.',
        path: ['policyFingerprint'],
      });
    }
    if (decision.policyRevision !== undefined && decision.policyFingerprint === undefined) {
      context.addIssue({
        code: 'custom',
        message: 'policyRevision requires policyFingerprint.',
        path: ['policyRevision'],
      });
    }
  });

export const guardProposalSchema = z
  .object({
    version: z.literal(1),
    generatedAt: z.string(),
    generatedBy: z.string().trim().min(1).optional(),
    proposalId: z.string().optional(),
    projectFingerprint: z.string().optional(),
    revision: z.number().int().positive().optional(),
    contentFingerprint: z.string().optional(),
    rules: z.array(guardRuleSchema),
    contracts: z.array(guardContractSchema),
    questions: z.array(z.string()),
    decisions: z.array(guardProposalDecisionSchema).optional(),
  })
  .superRefine((proposal, context) => {
    const decisionIds = new Set<string>();
    for (const [index, decision] of (proposal.decisions ?? []).entries()) {
      if (decision.decisionId === undefined) continue;
      if (decisionIds.has(decision.decisionId)) {
        context.addIssue({
          code: 'custom',
          message: 'decisionId values must be unique.',
          path: ['decisions', index, 'decisionId'],
        });
      }
      decisionIds.add(decision.decisionId);
    }
  });

export const guardAgentConfigSchema = z.object({
  version: z.literal(1),
  tools: z.enum(GUARD_TOOL_MODES),
  tooling: z
    .partialRecord(
      z.enum(GUARD_ADAPTER_NAMES),
      z.object({
        script: z
          .string()
          .trim()
          .min(1)
          .max(128)
          .regex(/^[A-Za-z0-9][A-Za-z0-9:._/-]*$/, 'Must be a package script name.'),
        enabled: z.boolean(),
      }),
    )
    .default({}),
  completionGate: z.object({
    enabled: z.boolean(),
    maxIterations: z.number().int().min(1).max(10),
    projectChecks: z.boolean(),
    checks: z.array(z.enum(PROJECT_CHECKS)),
    requiredStages: z.array(z.enum(GUARD_REQUIRED_STAGES)).min(1).default(['architecture-policy']),
  }),
});

export type GuardAgentConfig = z.input<typeof guardAgentConfigSchema>;
export type GuardAgentConfigOutput = z.output<typeof guardAgentConfigSchema>;
export type GuardApprovalPolicy = z.input<typeof guardApprovalPolicySchema>;
export type GuardBudget = z.input<typeof guardBudgetSchema>;
export type GuardConfig = z.input<typeof guardConfigSchema>;
export type GuardContract = z.input<typeof guardContractSchema>;
export type GuardGitHubActionsPolicy = z.input<typeof guardGitHubActionsPolicySchema>;
export type GuardPolicySurfacePolicy = z.input<typeof guardPolicySurfacePolicySchema>;
export type GuardProposalDecision = z.input<typeof guardProposalDecisionSchema>;
export type GuardProposalFile = z.input<typeof guardProposalSchema>;
export type GuardRule = z.input<typeof guardRuleSchema>;
export type GuardWaiver = z.input<typeof guardWaiverSchema>;
export type GuardWaiverDecision = z.input<typeof guardWaiverDecisionSchema>;
export type GuardWaiverPolicy = z.input<typeof guardWaiverPolicySchema>;
