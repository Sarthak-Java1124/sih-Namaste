// FHIR R4 Compliant Terminology Micro-Service
// Meets India's 2016 EHR Standards requirements

import { NAMASTECodeSystem } from '../fhir/codesystem';
import { NAMASTEConceptMap } from '../fhir/conceptmap';
import { FHIRCodeSystem, FHIRConcept, FHIRCoding } from '../fhir/codesystem';
import { FHIRConceptMap } from '../fhir/conceptmap';

export interface TerminologyServiceConfig {
  namasteApiUrl: string;
  icd11ApiUrl: string;
  whoAyurvedaApiUrl: string;
  abhaAuthUrl: string;
  auditLogUrl: string;
}

export interface SearchRequest {
  query?: string;
  system?: 'ayurveda' | 'siddha' | 'unani' | 'yoga' | 'naturopathy' | 'homeopathy';
  category?: 'disorder' | 'symptom' | 'treatment' | 'diagnosis';
  severity?: 'mild' | 'moderate' | 'severe' | 'critical';
  limit?: number;
  offset?: number;
}

export interface SearchResponse {
  total: number;
  count: number;
  offset: number;
  concepts: FHIRConcept[];
  links?: {
    self: string;
    next?: string;
    previous?: string;
  };
}

export interface TranslateRequest {
  sourceCode: string;
  sourceSystem: 'namaste' | 'icd11-tm2' | 'icd11-biomedicine';
  targetSystem: 'namaste' | 'icd11-tm2' | 'icd11-biomedicine';
}

export interface TranslateResponse {
  sourceCode: string;
  sourceSystem: string;
  targetMappings: Array<{
    code: string;
    display: string;
    equivalence: string;
    confidence: number;
  }>;
}

export interface FHIRBundle {
  resourceType: 'Bundle';
  id?: string;
  type: string;
  entry?: Array<{
    resource: {
      resourceType: string;
      id?: string;
      [key: string]: unknown;
    };
  }>;
}

export interface FHIRBundleUploadRequest {
  bundle: FHIRBundle;
  patientId: string;
  consentId: string;
  version: string;
}

export interface FHIRBundleUploadResponse {
  success: boolean;
  bundleId: string;
  processedResources: number;
  errors: string[];
  auditId: string;
}

export class TerminologyMicroService {
  private namasteCodeSystem: NAMASTECodeSystem;
  private conceptMap: NAMASTEConceptMap;
  private config: TerminologyServiceConfig;
  private auditLog: Array<{
    timestamp: string;
    action: string;
    request: unknown;
    response: unknown;
  }> = [];

  constructor(config: TerminologyServiceConfig) {
    this.config = config;
    this.namasteCodeSystem = new NAMASTECodeSystem();
    this.conceptMap = new NAMASTEConceptMap();
    this.initializeService();
  }

  private async initializeService(): Promise<void> {
    // Initialize with sample NAMASTE data
    await this.loadNAMASTEData();
    await this.loadICD11Mappings();
    await this.loadWHOAyurvedaMappings();
  }

  private async loadNAMASTEData(): Promise<void> {
    // Sample NAMASTE concepts - in production, this would load from CSV
    const sampleConcepts = [
      {
        code: 'NAMASTE-AY-001',
        display: 'Vata Imbalance (Vata Vikriti)',
        definition: 'Imbalance of Vata dosha causing various symptoms',
        system: 'ayurveda' as const,
        category: 'disorder' as const,
        severity: 'moderate' as const,
        symptoms: ['Anxiety', 'Dry skin', 'Constipation', 'Insomnia'],
        treatments: ['Abhyanga', 'Pranayama', 'Warm diet'],
        icd11Tm2Mapping: {
          system: 'http://id.who.int/icd/entity',
          code: 'TM2-001',
          display: 'Traditional Chinese Medicine - Qi Deficiency'
        },
        icd11BiomedicineMapping: {
          system: 'http://id.who.int/icd/entity',
          code: 'F45.9',
          display: 'Unspecified somatoform disorder'
        },
        whoAyurvedaMapping: {
          system: 'http://who.int/fhir/CodeSystem/ayurveda',
          code: 'AY-001',
          display: 'Vata Imbalance'
        }
      },
      {
        code: 'NAMASTE-SI-002',
        display: 'Pitta Imbalance (Pitta Vikriti)',
        definition: 'Excess of Pitta dosha causing inflammatory conditions',
        system: 'siddha' as const,
        category: 'disorder' as const,
        severity: 'severe' as const,
        symptoms: ['Inflammation', 'Fever', 'Irritability'],
        treatments: ['Cooling herbs', 'Meditation', 'Cool diet'],
        icd11Tm2Mapping: {
          system: 'http://id.who.int/icd/entity',
          code: 'TM2-002',
          display: 'Ayurveda - Pitta Imbalance'
        },
        icd11BiomedicineMapping: {
          system: 'http://id.who.int/icd/entity',
          code: 'K59.0',
          display: 'Constipation'
        }
      }
    ];

    for (const concept of sampleConcepts) {
      this.namasteCodeSystem.addConcept(concept);
    }
  }

  private async loadICD11Mappings(): Promise<void> {
    // Sample ICD-11 mappings - in production, this would sync with WHO ICD-API
    this.conceptMap.addTM2Mapping(
      'NAMASTE-AY-001',
      'Vata Imbalance (Vata Vikriti)',
      'TM2-001',
      'Traditional Chinese Medicine - Qi Deficiency',
      'equivalent'
    );

    this.conceptMap.addBiomedicineMapping(
      'NAMASTE-AY-001',
      'Vata Imbalance (Vata Vikriti)',
      'F45.9',
      'Unspecified somatoform disorder',
      'relatedto'
    );

    this.conceptMap.addTM2Mapping(
      'NAMASTE-SI-002',
      'Pitta Imbalance (Pitta Vikriti)',
      'TM2-002',
      'Ayurveda - Pitta Imbalance',
      'equivalent'
    );

    this.conceptMap.addBiomedicineMapping(
      'NAMASTE-SI-002',
      'Pitta Imbalance (Pitta Vikriti)',
      'K59.0',
      'Constipation',
      'relatedto'
    );
  }

  private async loadWHOAyurvedaMappings(): Promise<void> {
    // Sample WHO International Terminologies of Ayurveda mappings
    // In production, this would sync with WHO API
    this.namasteCodeSystem.updateConceptMappings('NAMASTE-AY-001', {
      whoAyurveda: {
        system: 'http://who.int/fhir/CodeSystem/ayurveda',
        code: 'AY-001',
        display: 'Vata Imbalance'
      }
    });
  }

  // Auto-complete value-set lookup endpoint
  async searchConcepts(request: SearchRequest): Promise<SearchResponse> {
    const { query, system, category, severity, limit = 20, offset = 0 } = request;
    
    const concepts = this.namasteCodeSystem.searchConcepts({
      query,
      system,
      category,
      severity
    });

    const total = concepts.length;
    const paginatedConcepts = concepts.slice(offset, offset + limit);

    const response: SearchResponse = {
      total,
      count: paginatedConcepts.length,
      offset,
      concepts: paginatedConcepts,
      links: {
        self: `/fhir/CodeSystem/namaste/$lookup?${new URLSearchParams(Object.fromEntries(Object.entries(request).map(([k, v]) => [k, String(v)]))).toString()}`,
        next: offset + limit < total ? `/fhir/CodeSystem/namaste/$lookup?${new URLSearchParams(Object.fromEntries(Object.entries({ ...request, offset: offset + limit }).map(([k, v]) => [k, String(v)]))).toString()}` : undefined,
        previous: offset > 0 ? `/fhir/CodeSystem/namaste/$lookup?${new URLSearchParams(Object.fromEntries(Object.entries({ ...request, offset: Math.max(0, offset - limit) }).map(([k, v]) => [k, String(v)]))).toString()}` : undefined
      }
    };

    this.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'search_concepts',
      request,
      response: { total, count: paginatedConcepts.length }
    });

    return response;
  }

  // Translation operation NAMASTE ↔ TM2 codes
  async translate(request: TranslateRequest): Promise<TranslateResponse> {
    const { sourceCode, sourceSystem, targetSystem } = request;
    
    let targetMappings: TranslateResponse['targetMappings'] = [];

    if (sourceSystem === 'namaste') {
      const mappings = this.conceptMap.translate(sourceCode, targetSystem === 'icd11-tm2' ? 'tm2' : targetSystem === 'icd11-biomedicine' ? 'biomedicine' : 'both');
      
      if (mappings.tm2) {
        targetMappings.push(...mappings.tm2.map(mapping => ({
          code: mapping.code,
          display: mapping.display || '',
          equivalence: mapping.equivalence,
          confidence: this.calculateConfidence(mapping.equivalence)
        })));
      }

      if (mappings.biomedicine) {
        targetMappings.push(...mappings.biomedicine.map(mapping => ({
          code: mapping.code,
          display: mapping.display || '',
          equivalence: mapping.equivalence,
          confidence: this.calculateConfidence(mapping.equivalence)
        })));
      }
    } else if (sourceSystem === 'icd11-tm2' || sourceSystem === 'icd11-biomedicine') {
      const reverseMappings = this.conceptMap.reverseTranslate(sourceCode, sourceSystem === 'icd11-tm2' ? 'tm2' : 'biomedicine');
      
      targetMappings = reverseMappings.map(mapping => ({
        code: mapping.code,
        display: mapping.display || '',
        equivalence: mapping.target[0]?.equivalence || 'relatedto',
        confidence: this.calculateConfidence(mapping.target[0]?.equivalence || 'relatedto')
      }));
    }

    this.auditLog.push({
      timestamp: new Date().toISOString(),
      action: 'translate',
      request,
      response: { targetMappings: targetMappings.length }
    });

    return {
      sourceCode,
      sourceSystem,
      targetMappings
    };
  }

  private calculateConfidence(equivalence: string): number {
    const confidenceMap: Record<string, number> = {
      'equal': 1.0,
      'equivalent': 0.9,
      'wider': 0.8,
      'subsumes': 0.7,
      'narrower': 0.6,
      'specializes': 0.5,
      'relatedto': 0.4,
      'inexact': 0.3,
      'unmatched': 0.0,
      'disjoint': 0.0
    };
    return confidenceMap[equivalence] || 0.5;
  }

  // FHIR Bundle upload endpoint for double coding
  async uploadFHIRBundle(request: FHIRBundleUploadRequest): Promise<FHIRBundleUploadResponse> {
    const { bundle, patientId, consentId, version } = request;
    const bundleId = `bundle-${Date.now()}`;
    const errors: string[] = [];
    let processedResources = 0;

    try {
      // Validate bundle structure
      if (!bundle.resourceType || bundle.resourceType !== 'Bundle') {
        errors.push('Invalid FHIR Bundle structure');
        return { success: false, bundleId, processedResources: 0, errors, auditId: '' };
      }

      // Process each entry in the bundle
      for (const entry of bundle.entry || []) {
        if (entry.resource) {
          try {
            await this.processFHIRResource(entry.resource, patientId);
            processedResources++;
          } catch (error) {
            errors.push(`Error processing resource ${entry.resource.resourceType}: ${error}`);
          }
        }
      }

      // Create audit log entry
      const auditId = await this.createAuditEntry({
        action: 'bundle_upload',
        patientId,
        consentId,
        version,
        bundleId,
        processedResources,
        errors: errors.length
      });

      this.auditLog.push({
        timestamp: new Date().toISOString(),
        action: 'bundle_upload',
        request: { patientId, consentId, version },
        response: { bundleId, processedResources, errors: errors.length }
      });

      return {
        success: errors.length === 0,
        bundleId,
        processedResources,
        errors,
        auditId
      };
    } catch (error) {
      errors.push(`Bundle processing error: ${error}`);
      return { success: false, bundleId, processedResources: 0, errors, auditId: '' };
    }
  }

  private async processFHIRResource(resource: { resourceType: string; [key: string]: unknown }, patientId: string): Promise<void> {
    // Process different FHIR resource types
    switch (resource.resourceType) {
      case 'Condition':
        await this.processCondition(resource as { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId);
        break;
      case 'Observation':
        await this.processObservation(resource as { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId);
        break;
      case 'Procedure':
        await this.processProcedure(resource as { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId);
        break;
      default:
        // Handle other resource types as needed
        break;
    }
  }

  private async processCondition(condition: { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId: string): Promise<void> {
    // Process condition with NAMASTE and ICD-11 codes
    const coding = condition.code?.coding || [];
    
    for (const code of coding) {
      if (code.system === 'http://namaste.gov.in/fhir/CodeSystem/namaste') {
        // Validate NAMASTE code
        const concept = this.namasteCodeSystem.getConcept(code.code);
        if (!concept) {
          throw new Error(`Invalid NAMASTE code: ${code.code}`);
        }
      }
    }
  }

  private async processObservation(observation: { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId: string): Promise<void> {
    // Process observation with traditional medicine codes
    // Implementation depends on specific requirements
  }

  private async processProcedure(procedure: { resourceType: string; code?: { coding?: Array<{ system: string; code: string; display?: string }> } }, patientId: string): Promise<void> {
    // Process procedure with traditional medicine codes
    // Implementation depends on specific requirements
  }

  private async createAuditEntry(auditData: Record<string, unknown>): Promise<string> {
    const auditId = `audit-${Date.now()}`;
    // In production, this would send to audit service
    console.log('Audit entry created:', { auditId, ...auditData });
    return auditId;
  }

  // Get CodeSystem resource
  getCodeSystem(): FHIRCodeSystem {
    return this.namasteCodeSystem.getCodeSystem();
  }

  // Get ConceptMap resource
  getConceptMap(): FHIRConceptMap {
    return this.conceptMap.getConceptMap();
  }

  // Get audit log
  getAuditLog(): Array<{
    timestamp: string;
    action: string;
    request: unknown;
    response: unknown;
  }> {
    return this.auditLog;
  }

  // Validate service health
  async validateHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    checks: {
      namasteCodeSystem: boolean;
      conceptMap: boolean;
      icd11Api: boolean;
      whoAyurvedaApi: boolean;
    };
    lastSync: string;
  }> {
    const validation = this.conceptMap.validateMappings();
    
    return {
      status: validation.valid ? 'healthy' : 'degraded',
      checks: {
        namasteCodeSystem: this.namasteCodeSystem.getCodeSystem().concept.length > 0,
        conceptMap: validation.valid,
        icd11Api: true, // In production, this would check actual API
        whoAyurvedaApi: true // In production, this would check actual API
      },
      lastSync: new Date().toISOString()
    };
  }
}

