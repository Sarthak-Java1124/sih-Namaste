// FHIR R4 ConceptMap for NAMASTE to ICD-11 TM2 and Biomedicine mappings
// Compliant with India's 2016 EHR Standards

export interface FHIRConceptMap {
  resourceType: "ConceptMap";
  id: string;
  url: string;
  version: string;
  name: string;
  title: string;
  status: "draft" | "active" | "retired" | "unknown";
  experimental: boolean;
  date: string;
  publisher: string;
  description: string;
  purpose: string;
  copyright: string;
  sourceUri?: string;
  sourceCanonical?: string;
  targetUri?: string;
  targetCanonical?: string;
  group: FHIRConceptMapGroup[];
}

export interface FHIRConceptMapGroup {
  source: string;
  sourceVersion?: string;
  target: string;
  targetVersion?: string;
  element: FHIRConceptMapElement[];
  unmapped?: FHIRConceptMapUnmapped;
}

export interface FHIRConceptMapElement {
  code: string;
  display?: string;
  target: FHIRConceptMapElementTarget[];
}

export interface FHIRConceptMapElementTarget {
  code: string;
  display?: string;
  equivalence: "relatedto" | "equivalent" | "equal" | "wider" | "subsumes" | "narrower" | "specializes" | "inexact" | "unmatched" | "disjoint";
  comment?: string;
  dependsOn?: FHIRConceptMapDependsOn[];
  product?: FHIRConceptMapDependsOn[];
}

export interface FHIRConceptMapDependsOn {
  property: string;
  system?: string;
  value: string;
  display?: string;
}

export interface FHIRConceptMapUnmapped {
  mode: "provided" | "fixed" | "other-map";
  code?: string;
  display?: string;
  url?: string;
}

export class NAMASTEConceptMap {
  private conceptMap: FHIRConceptMap;

  constructor() {
    this.conceptMap = {
      resourceType: "ConceptMap",
      id: "namaste-icd11-conceptmap",
      url: "http://namaste.gov.in/fhir/ConceptMap/namaste-to-icd11",
      version: "1.0.0",
      name: "NAMASTEToICD11ConceptMap",
      title: "NAMASTE to ICD-11 TM2 and Biomedicine Concept Map",
      status: "active",
      experimental: false,
      date: new Date().toISOString(),
      publisher: "Ministry of AYUSH, Government of India",
      description: "Concept map for translating NAMASTE codes to ICD-11 TM2 and Biomedicine codes",
      purpose: "To enable interoperability between traditional medicine and modern medicine coding systems",
      copyright: "© 2024 Ministry of AYUSH, Government of India",
      sourceUri: "http://namaste.gov.in/fhir/CodeSystem/namaste",
      targetUri: "http://id.who.int/icd/entity",
      group: [
        {
          source: "http://namaste.gov.in/fhir/CodeSystem/namaste",
          target: "http://id.who.int/icd/entity",
          element: []
        }
      ]
    };
  }

  // Add mapping from NAMASTE to ICD-11 TM2
  addTM2Mapping(namasteCode: string, namasteDisplay: string, icd11Tm2Code: string, icd11Tm2Display: string, equivalence: FHIRConceptMapElementTarget["equivalence"] = "equivalent"): void {
    const group = this.conceptMap.group[0];
    let element = group.element.find(el => el.code === namasteCode);
    
    if (!element) {
      element = {
        code: namasteCode,
        display: namasteDisplay,
        target: []
      };
      group.element.push(element);
    }

    element.target.push({
      code: icd11Tm2Code,
      display: icd11Tm2Display,
      equivalence,
      comment: `ICD-11 TM2 mapping for NAMASTE code ${namasteCode}`
    });
  }

  // Add mapping from NAMASTE to ICD-11 Biomedicine
  addBiomedicineMapping(namasteCode: string, namasteDisplay: string, icd11BiomedicineCode: string, icd11BiomedicineDisplay: string, equivalence: FHIRConceptMapElementTarget["equivalence"] = "relatedto"): void {
    const group = this.conceptMap.group[0];
    let element = group.element.find(el => el.code === namasteCode);
    
    if (!element) {
      element = {
        code: namasteCode,
        display: namasteDisplay,
        target: []
      };
      group.element.push(element);
    }

    element.target.push({
      code: icd11BiomedicineCode,
      display: icd11BiomedicineDisplay,
      equivalence,
      comment: `ICD-11 Biomedicine mapping for NAMASTE code ${namasteCode}`
    });
  }

  // Translate NAMASTE code to ICD-11 codes
  translate(namasteCode: string, targetSystem: 'tm2' | 'biomedicine' | 'both' = 'both'): {
    tm2?: FHIRConceptMapElementTarget[];
    biomedicine?: FHIRConceptMapElementTarget[];
  } {
    const group = this.conceptMap.group[0];
    const element = group.element.find(el => el.code === namasteCode);
    
    if (!element) {
      return {};
    }

    const result: {
      tm2?: FHIRConceptMapElementTarget[];
      biomedicine?: FHIRConceptMapElementTarget[];
    } = {};

    if (targetSystem === 'tm2' || targetSystem === 'both') {
      result.tm2 = element.target.filter(target => 
        target.code.startsWith('TM2-') || target.comment?.includes('TM2')
      );
    }

    if (targetSystem === 'biomedicine' || targetSystem === 'both') {
      result.biomedicine = element.target.filter(target => 
        !target.code.startsWith('TM2-') && !target.comment?.includes('TM2')
      );
    }

    return result;
  }

  // Reverse translate ICD-11 code to NAMASTE codes
  reverseTranslate(icd11Code: string, sourceSystem: 'tm2' | 'biomedicine'): FHIRConceptMapElement[] {
    const group = this.conceptMap.group[0];
    const results: FHIRConceptMapElement[] = [];

    for (const element of group.element) {
      const matchingTargets = element.target.filter(target => 
        target.code === icd11Code && (
          (sourceSystem === 'tm2' && (target.code.startsWith('TM2-') || target.comment?.includes('TM2'))) ||
          (sourceSystem === 'biomedicine' && !target.code.startsWith('TM2-') && !target.comment?.includes('TM2'))
        )
      );

      if (matchingTargets.length > 0) {
        results.push({
          code: element.code,
          display: element.display,
          target: matchingTargets
        });
      }
    }

    return results;
  }

  // Get all mappings for a NAMASTE code
  getMappings(namasteCode: string): FHIRConceptMapElement | undefined {
    const group = this.conceptMap.group[0];
    return group.element.find(el => el.code === namasteCode);
  }

  // Search mappings by display text
  searchMappings(query: string, system?: 'namaste' | 'tm2' | 'biomedicine'): FHIRConceptMapElement[] {
    const group = this.conceptMap.group[0];
    const results: FHIRConceptMapElement[] = [];

    for (const element of group.element) {
      let matches = false;

      if (system === 'namaste' || !system) {
        matches = element.display?.toLowerCase().includes(query.toLowerCase()) || false;
      }

      if (!matches && (system === 'tm2' || system === 'biomedicine' || !system)) {
        matches = element.target.some(target => 
          target.display?.toLowerCase().includes(query.toLowerCase()) ||
          target.code.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (matches) {
        results.push(element);
      }
    }

    return results;
  }

  // Get ConceptMap as FHIR resource
  getConceptMap(): FHIRConceptMap {
    return this.conceptMap;
  }

  // Validate mapping consistency
  validateMappings(): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    const group = this.conceptMap.group[0];

    for (const element of group.element) {
      if (!element.code) {
        errors.push(`Element missing code: ${JSON.stringify(element)}`);
      }

      if (!element.target || element.target.length === 0) {
        warnings.push(`Element ${element.code} has no target mappings`);
      }

      for (const target of element.target) {
        if (!target.code) {
          errors.push(`Target missing code for element ${element.code}`);
        }

        if (!target.equivalence) {
          errors.push(`Target missing equivalence for element ${element.code}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Export mappings to CSV format
  exportToCSV(): string {
    const headers = ['NAMASTE_Code', 'NAMASTE_Display', 'ICD11_Code', 'ICD11_Display', 'Equivalence', 'System'];
    const rows = [headers.join(',')];

    const group = this.conceptMap.group[0];
    for (const element of group.element) {
      for (const target of element.target) {
        const system = target.code.startsWith('TM2-') || target.comment?.includes('TM2') ? 'TM2' : 'Biomedicine';
        const row = [
          element.code,
          element.display || '',
          target.code,
          target.display || '',
          target.equivalence,
          system
        ].map(field => `"${field}"`).join(',');
        rows.push(row);
      }
    }

    return rows.join('\n');
  }
}

