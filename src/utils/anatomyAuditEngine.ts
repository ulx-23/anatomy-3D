import type { AnatomyOrgan, Laterality } from '../types/anatomy';

export interface BilateralAuditIssue {
  organId: string;
  organName: string;
  severity: 'error' | 'warning';
  code:
    | 'DUPLICATE_STRUCTURE_ID'
    | 'MISSING_LEFT_COUNTERPART'
    | 'MISSING_RIGHT_COUNTERPART'
    | 'ASYMMETRIC_BILATERAL_SUBMESH'
    | 'MISSING_3D_MODEL'
    | 'INCOMPLETE_METADATA'
    | 'UNVALIDATED_CLINICAL';
  message: string;
}

export interface BilateralAuditReport {
  timestamp: string;
  totalOrgans: number;
  totalSubMeshes: number;
  totalRightSubMeshes: number;
  totalLeftSubMeshes: number;
  totalMidlineSubMeshes: number;
  countsByLaterality: Record<Laterality, number>;
  pairedRightLeftCompleteCount: number;
  unpairedPreservedCount: number;
  missingLeftCounterparts: string[];
  missingRightCounterparts: string[];
  missing3DModels: string[];
  missingInformation: string[];
  issues: BilateralAuditIssue[];
  isBilateralComplete: boolean;
}

export function runAutomatedAnatomyAudit(organs: AnatomyOrgan[]): BilateralAuditReport {
  const byId = new Map(organs.map((o) => [o.id, o]));
  const countsByLaterality: Record<Laterality, number> = {
    right: 0,
    left: 0,
    bilateral: 0,
    midline: 0,
    unpaired: 0,
  };

  let totalSubMeshes = 0;
  let totalRightSubMeshes = 0;
  let totalLeftSubMeshes = 0;
  let totalMidlineSubMeshes = 0;
  let pairedRightLeftCompleteCount = 0;

  const missingLeftCounterparts: string[] = [];
  const missingRightCounterparts: string[] = [];
  const missing3DModels: string[] = [];
  const missingInformation: string[] = [];
  const issues: BilateralAuditIssue[] = [];

  const seenIds = new Set<string>();
  let duplicateIdCount = 0;

  for (const organ of organs) {
    if (seenIds.has(organ.id)) {
      duplicateIdCount += 1;
      issues.push({
        organId: organ.id,
        organName: organ.name,
        severity: 'error',
        code: 'DUPLICATE_STRUCTURE_ID',
        message: `ID struktur duplikat ditemukan pada database: ${organ.id}.`,
      });
    }
    seenIds.add(organ.id);

    countsByLaterality[organ.laterality] = (countsByLaterality[organ.laterality] || 0) + 1;

    const meshCount = organ.meshNames?.length || 0;
    totalSubMeshes += meshCount;
    const rCount = organ.qualityControl?.rightSubMeshCount ?? 0;
    const lCount = organ.qualityControl?.leftSubMeshCount ?? 0;
    const mCount = organ.qualityControl?.midlineSubMeshCount ?? 0;
    totalRightSubMeshes += rCount;
    totalLeftSubMeshes += lCount;
    totalMidlineSubMeshes += mCount;

    // 1. Check 3D model availability
    if (!organ.modelPath || meshCount === 0) {
      missing3DModels.push(organ.id);
      issues.push({
        organId: organ.id,
        organName: organ.name,
        severity: 'error',
        code: 'MISSING_3D_MODEL',
        message: 'Model 3D (.glb) atau daftar mesh belum tersedia.',
      });
    }

    // 2. Check required anatomical metadata
    if (
      !organ.name ||
      !organ.scientificName ||
      !organ.englishName ||
      !organ.location ||
      !organ.function ||
      !organ.parentStructure
    ) {
      missingInformation.push(organ.id);
      issues.push({
        organId: organ.id,
        organName: organ.name,
        severity: 'error',
        code: 'INCOMPLETE_METADATA',
        message: 'Informasi nama Indonesia/Latin/Inggris, lokasi, fungsi, atau induk belum lengkap.',
      });
    }

    // 3. Check Right -> Left counterpart parity
    if (organ.laterality === 'right') {
      const partner = organ.pairedCounterpartId ? byId.get(organ.pairedCounterpartId) : undefined;
      if (!partner || partner.laterality !== 'left') {
        missingLeftCounterparts.push(organ.id);
        issues.push({
          organId: organ.id,
          organName: organ.name,
          severity: 'error',
          code: 'MISSING_LEFT_COUNTERPART',
          message: `Struktur sisi kanan tersedia tetapi pasangan sisi kiri (${organ.pairedCounterpartId || '?'}) belum tersedia.`,
        });
      } else {
        pairedRightLeftCompleteCount += 1;
      }
    }

    // 4. Check Left -> Right counterpart parity
    if (organ.laterality === 'left') {
      const partner = organ.pairedCounterpartId ? byId.get(organ.pairedCounterpartId) : undefined;
      if (!partner || partner.laterality !== 'right') {
        missingRightCounterparts.push(organ.id);
        issues.push({
          organId: organ.id,
          organName: organ.name,
          severity: 'error',
          code: 'MISSING_RIGHT_COUNTERPART',
          message: `Struktur sisi kiri tersedia tetapi pasangan sisi kanan (${organ.pairedCounterpartId || '?'}) belum tersedia.`,
        });
      }
    }

    // 5. Check Bilateral organ has both Right & Left sub-meshes
    if (organ.laterality === 'bilateral' && (rCount === 0 || lCount === 0)) {
      issues.push({
        organId: organ.id,
        organName: organ.name,
        severity: 'warning',
        code: 'ASYMMETRIC_BILATERAL_SUBMESH',
        message: `Struktur bilateral memiliki sub-mesh kanan=${rCount}, kiri=${lCount}.`,
      });
    }
  }

  const hasCriticalErrors =
    duplicateIdCount > 0 ||
    missingLeftCounterparts.length > 0 ||
    missingRightCounterparts.length > 0 ||
    missing3DModels.length > 0 ||
    missingInformation.length > 0;

  return {
    timestamp: new Date().toISOString(),
    totalOrgans: organs.length,
    totalSubMeshes,
    totalRightSubMeshes,
    totalLeftSubMeshes,
    totalMidlineSubMeshes,
    countsByLaterality,
    pairedRightLeftCompleteCount,
    unpairedPreservedCount: countsByLaterality.unpaired + countsByLaterality.midline,
    missingLeftCounterparts,
    missingRightCounterparts,
    missing3DModels,
    missingInformation,
    issues,
    isBilateralComplete: !hasCriticalErrors,
  };
}
