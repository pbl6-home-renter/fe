import { z } from 'zod';

const MAX_REPAIR_COST = 2_147_483_647;

export const issueUpdateSchema = z.object({
  assignedTo: z.string().trim().max(500),
  repairCost: z.number().int('invalidCost').min(0, 'invalidCost').max(MAX_REPAIR_COST, 'invalidCost').nullable(),
  resolutionNote: z.string().trim().max(500),
});
export type IssueUpdateFormValues = z.infer<typeof issueUpdateSchema>;
