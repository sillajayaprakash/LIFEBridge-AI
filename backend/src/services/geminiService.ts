import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';
import { GeminiStructuredAnalysis, IncidentRecord } from '../types/incident.js';
import { geminiAnalysisSchema } from '../utils/validation.js';
import { readEvidenceBuffer } from './storageService.js';

export interface GeminiClientLike {
  models: {
    generateContent: (params: {
      model: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      contents: any;
      config?: Record<string, unknown>;
    }) => Promise<{ text?: string }>;
  };
}

export class GeminiServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
  }
}

const SYSTEM_INSTRUCTIONS = `You are LIFEBridge AI, an emergency triage and coordination assistant.
Analyze the submitted emergency report (in English or Hindi) along with any attached image or audio evidence.

CRITICAL SAFETY & ACCURACY RULES:
1. NEVER invent emergency phone numbers, hospitals, addresses, or GPS coordinates.
2. NEVER claim that authorities have been contacted or rescue teams have been dispatched.
3. NEVER invent the number of affected people; set reported_count/estimated_count to null unless explicitly supported by evidence.
4. NEVER present AI estimates as confirmed facts. Set location.verified to false.
5. Do NOT recommend that untrained users enter floodwater, fire zones, or damaged structures.
6. Always preserve uncertainty and list missing_information clearly.
7. Output ONLY valid JSON matching the exact required schema.`;

function buildPrompt(incident: IncidentRecord, limitations: string[]): string {
  return `${SYSTEM_INSTRUCTIONS}

Incident ID: ${incident.id}
Reported Category: ${incident.category}
Reported Language: ${incident.language}
Reported Location: ${incident.location}
User Description: ${incident.description}
Evidence Limitations: ${limitations.length > 0 ? limitations.join('; ') : 'None'}

Return a single JSON object with these exact keys:
- category (string, e.g. "FLOOD", "FIRE", "ROAD", "MEDICAL")
- urgency ("CRITICAL" | "MODERATE" | "LOW")
- confidence (number between 0 and 1)
- summary (string)
- language_detected (string, e.g. "English" or "Hindi")
- location: { reported_location: string|null, coordinates: null, verified: false }
- affected_people: { reported_count: number|null, estimated_count: number|null, vulnerable_groups: string[] }
- hazards: [{ name: string, evidence: string, severity: "HIGH"|"MEDIUM"|"LOW" }]
- evidence_summary: { text_analyzed: boolean, images_analyzed: boolean, audio_analyzed: boolean, observations: string[] }
- missing_information: string[]
- recommended_actions: [{ action: string, priority: "IMMEDIATE"|"HIGH"|"MODERATE", reason: string }]
- actions_to_avoid: string[]
- uncertainties: string[]
- disclaimer: "AI-generated assessment. Details have not been independently verified."`;
}

export async function analyzeIncidentWithGemini(
  incident: IncidentRecord,
  clientOverride?: GeminiClientLike
): Promise<{
  analysis: GeminiStructuredAnalysis;
  modelIdentifier: string;
  limitations: string[];
}> {
  if (!clientOverride && !env.geminiApiKey) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server.',
      503
    );
  }

  const ai: GeminiClientLike =
    clientOverride ?? new GoogleGenAI({ apiKey: env.geminiApiKey });

  const parts: unknown[] = [];
  const limitations: string[] = [];
  let hasImage = false;
  let hasAudio = false;

  for (const ev of incident.evidence) {
    try {
      const buffer = await readEvidenceBuffer(ev.storedFilename);
      if (!buffer) {
        limitations.push(`Evidence file ${ev.originalName} could not be located.`);
        continue;
      }
      parts.push({
        inlineData: {
          mimeType: ev.mimeType,
          data: buffer.toString('base64'),
        },
      });
      if (ev.type === 'image') hasImage = true;
      if (ev.type === 'audio') hasAudio = true;
    } catch {
      limitations.push(`Failed to read evidence file ${ev.originalName}.`);
    }
  }

  const prompt = buildPrompt(incident, limitations);
  parts.unshift({ text: prompt });

  let rawText: string | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new GeminiServiceError('Gemini analysis request timed out.', 504)),
        env.geminiTimeoutMs
      )
    );

    const response = await Promise.race([
      ai.models.generateContent({
        model: env.geminiModel,
        contents: parts,
        config: {
          responseMimeType: 'application/json',
        },
      }),
      timeoutPromise,
    ]);

    rawText = response.text;
  } catch (err) {
    if (err instanceof GeminiServiceError) throw err;
    const errObj = err as { name?: string; status?: number; statusCode?: number; message?: string };
    console.error(
      'Gemini API call failed for incident',
      incident.id,
      '| status:',
      errObj?.status ?? errObj?.statusCode ?? 'unknown',
      '| error:',
      errObj?.name ?? 'Error',
      errObj?.message ?? ''
    );
    throw new GeminiServiceError(
      'Gemini AI service failed to process the incident.',
      502
    );
  }

  if (!rawText) {
    throw new GeminiServiceError('Gemini returned an empty response.', 502);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new GeminiServiceError('Gemini returned malformed JSON.', 502);
  }

  const validated = geminiAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new GeminiServiceError(
      'Gemini response failed structured schema validation.',
      502
    );
  }

  const analysis = validated.data;
  if (limitations.length > 0) {
    analysis.uncertainties = [...analysis.uncertainties, ...limitations];
  }
  analysis.evidence_summary.images_analyzed =
    analysis.evidence_summary.images_analyzed && hasImage;
  analysis.evidence_summary.audio_analyzed =
    analysis.evidence_summary.audio_analyzed && hasAudio;

  return {
    analysis,
    modelIdentifier: env.geminiModel,
    limitations,
  };
}
