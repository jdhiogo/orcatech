'use server';
/**
 * @fileOverview An AI agent that generates a preliminary budget breakdown for construction projects.
 *
 * - aiBudgetEstimator - A function that handles the AI budget estimation process.
 * - AIBudgetEstimatorInput - The input type for the aiBudgetEstimator function.
 * - AIBudgetEstimatorOutput - The return type for the aiBudgetEstimator function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIBudgetEstimatorInputSchema = z.object({
  buildingType: z.string().describe('The type of building (e.g., residential, commercial, industrial).'),
  sizeSqMeters: z.number().positive().describe('The estimated size of the project in square meters.'),
  desiredQuality: z.enum(['low', 'medium', 'high', 'premium']).describe('The desired quality level for the construction.'),
  additionalDetails: z.string().optional().describe('Any additional high-level details or specific requirements for the project.'),
});
export type AIBudgetEstimatorInput = z.infer<typeof AIBudgetEstimatorInputSchema>;

const AIBudgetEstimatorOutputSchema = z.object({
  estimatedMaterialCost: z.number().positive().describe('The estimated total cost for materials in USD.'),
  estimatedLaborCost: z.number().positive().describe('The estimated total cost for labor in USD.'),
  totalEstimatedCost: z.number().positive().describe('The sum of estimated material and labor costs in USD.'),
  costBreakdown: z.string().describe('A detailed text breakdown of the estimated costs, including reasoning and assumptions.'),
  suggestedMaterials: z.array(z.string()).describe('A list of suggested materials based on the project type and desired quality.'),
});
export type AIBudgetEstimatorOutput = z.infer<typeof AIBudgetEstimatorOutputSchema>;

export async function aiBudgetEstimator(input: AIBudgetEstimatorInput): Promise<AIBudgetEstimatorOutput> {
  return aiBudgetEstimatorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiBudgetEstimatorPrompt',
  input: { schema: AIBudgetEstimatorInputSchema },
  output: { schema: AIBudgetEstimatorOutputSchema },
  prompt: `You are an expert construction project estimator. Your task is to generate a preliminary budget breakdown for a construction project based on high-level details provided by the user.

Input Project Details:
- Building Type: {{{buildingType}}}
- Size (square meters): {{{sizeSqMeters}}}
- Desired Quality: {{{desiredQuality}}}
{{#if additionalDetails}}- Additional Details: {{{additionalDetails}}}{{/if}}

Provide the estimated material cost, estimated labor cost, and the total estimated cost in USD. Also, include a detailed cost breakdown explaining your estimates and assumptions. Finally, suggest suitable materials based on the building type and desired quality.

The output must be a JSON object conforming to the AIBudgetEstimatorOutputSchema. Ensure all numeric values are positive. If no additional details are provided, omit that field.
`,
});

const aiBudgetEstimatorFlow = ai.defineFlow(
  {
    name: 'aiBudgetEstimatorFlow',
    inputSchema: AIBudgetEstimatorInputSchema,
    outputSchema: AIBudgetEstimatorOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
