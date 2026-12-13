import { Request, Response } from 'express';
import { incidentRepository } from '../services/incidentRepository.js';
import { resourceRepository } from '../services/resourceRepository.js';

function buildSimplePdf(lines: string[]): Buffer {
  const escaped = lines.map((l) =>
    l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  );
  const textOps = escaped
    .map((line, i) => `BT /F1 10 Tf 50 ${760 - i * 16} Td (${line}) Tj ET`)
    .join('\n');

  const objects: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(textOps, 'utf8')} >> stream\n${textOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

export const getAnalytics = async (req: Request, res: Response) => {
  const startDate =
    typeof req.query.startDate === 'string' ? new Date(req.query.startDate) : null;
  const endDate =
    typeof req.query.endDate === 'string' ? new Date(req.query.endDate) : null;

  let incidents = await incidentRepository.findAll();

  if (startDate && !Number.isNaN(startDate.getTime())) {
    incidents = incidents.filter((i) => new Date(i.createdAt) >= startDate);
  }
  if (endDate && !Number.isNaN(endDate.getTime())) {
    incidents = incidents.filter((i) => new Date(i.createdAt) <= endDate);
  }

  const byUrgency = { CRITICAL: 0, MODERATE: 0, LOW: 0 };
  const byStatus: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  const trendsMap: Record<string, number> = {};
  let resolvedCount = 0;
  let resourceAssociations = 0;

  for (const inc of incidents) {
    byUrgency[inc.urgency] = (byUrgency[inc.urgency] ?? 0) + 1;
    byStatus[inc.status] = (byStatus[inc.status] ?? 0) + 1;
    byCategory[inc.category] = (byCategory[inc.category] ?? 0) + 1;

    const day = inc.createdAt.slice(0, 10);
    trendsMap[day] = (trendsMap[day] ?? 0) + 1;

    if (inc.status === 'Resolved' || inc.status === 'Verified Closed') {
      resolvedCount += 1;
    }
    resourceAssociations += inc.linkedResourceIds?.length ?? 0;
  }

  const trends = Object.entries(trendsMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  res.json({
    totalIncidents: incidents.length,
    byUrgency,
    byStatus,
    byCategory,
    trends,
    resolvedCount,
    unresolvedCount: incidents.length - resolvedCount,
    resolutionRate:
      incidents.length > 0
        ? Number(((resolvedCount / incidents.length) * 100).toFixed(1))
        : 0,
    resourceAssociations,
  });
};

export const exportIncidentReport = async (req: Request, res: Response) => {
  const incidentId = String(req.params.id);
  const format = req.query.format === 'pdf' ? 'pdf' : 'json';

  const incident = await incidentRepository.findById(incidentId);
  if (!incident) {
    res.status(404).json({ error: 'Incident not found' });
    return;
  }

  const linkedIds = incident.linkedResourceIds ?? [];
  const linkedResources = (
    await Promise.all(linkedIds.map((id) => resourceRepository.findById(id)))
  )
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      verificationStatus: r.verificationStatus,
      sourceUrl: r.sourceUrl,
      lastVerifiedAt: r.lastVerifiedAt,
    }));

  // Exclude sensitive evidence files and personal metadata
  const reportPayload = {
    reportGeneratedAt: new Date().toISOString(),
    verificationNotice:
      'AI-generated observations are preliminary and have not been independently verified.',
    incident: {
      id: incident.id,
      title: incident.title,
      category: incident.category,
      location: incident.location,
      urgency: incident.urgency,
      status: incident.status,
      userReportedDescription: incident.description,
      createdAt: incident.createdAt,
      updatedAt: incident.updatedAt,
    },
    aiAnalysis: incident.analysis
      ? {
          status: incident.analysisStatus,
          model: incident.modelIdentifier,
          confidence: incident.analysis.confidence,
          summary: incident.analysis.summary,
          hazards: incident.analysis.hazards,
          missingInformation: incident.analysis.missing_information,
          recommendedActions: incident.analysis.recommended_actions,
          actionsToAvoid: incident.analysis.actions_to_avoid,
          uncertainties: incident.analysis.uncertainties,
          disclaimer: incident.analysis.disclaimer,
        }
      : null,
    associatedResources: linkedResources,
  };

  if (format === 'pdf') {
    const lines = [
      `LIFEBridge AI - Incident Report (${incident.id})`,
      `Generated: ${reportPayload.reportGeneratedAt}`,
      `Notice: ${reportPayload.verificationNotice}`,
      `Title: ${incident.title}`,
      `Category: ${incident.category} | Urgency: ${incident.urgency} | Status: ${incident.status}`,
      `Location: ${incident.location}`,
      `User Report: ${incident.description.slice(0, 90)}`,
      `AI Summary: ${incident.analysis?.summary?.slice(0, 90) ?? 'Pending analysis'}`,
      `Associated Resources: ${linkedResources.length}`,
    ];
    const pdfBuffer = buildSimplePdf(lines);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${incident.id}-report.pdf"`
    );
    res.send(pdfBuffer);
    return;
  }

  res.json(reportPayload);
};
