// FHIR R4 CodeSystem for NAMASTE Terminologies
// Compliant with India's 2016 EHR Standards

export interface FHIRCodeSystem {
  resourceType: "CodeSystem";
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
  caseSensitive: boolean;
  valueSet: string;
  hierarchyMeaning: "grouped-by" | "is-a" | "part-of" | "classified-with";
  compositional: boolean;
  versionNeeded: boolean;
  content: "not-present" | "example" | "fragment" | "complete" | "supplement";
  count: number;
  filter: FHIRCodeSystemFilter[];
  property: FHIRCodeSystemProperty[];
  concept: FHIRConcept[];
  supplement?: string;
}

export interface FHIRCodeSystemFilter {
  code: string;
  description: string;
  operator: "=" | "is-a" | "descendent-of" | "is-not-a" | "regex" | "in" | "not-in" | "generalizes" | "exists";
  value: string;
}

export interface FHIRCodeSystemProperty {
  code: string;
  uri?: string;
  description: string;
  type: "code" | "Coding" | "string" | "integer" | "boolean" | "dateTime" | "decimal";
}

export interface FHIRConcept {
  code: string;
  display: string;
  definition?: string;
  designation?: FHIRConceptDesignation[];
  property?: FHIRConceptProperty[];
  concept?: FHIRConcept[];
}

export interface FHIRConceptDesignation {
  language: string;
  use?: FHIRCoding;
  value: string;
}

export interface FHIRConceptProperty {
  code: string;
  valueCode?: string;
  valueCoding?: FHIRCoding;
  valueString?: string;
  valueInteger?: number;
  valueBoolean?: boolean;
  valueDateTime?: string;
  valueDecimal?: number;
}

export interface FHIRCoding {
  system?: string;
  version?: string;
  code?: string;
  display?: string;
  userSelected?: boolean;
}

export class NAMASTECodeSystem {
  private codeSystem: FHIRCodeSystem;

  constructor() {
    this.codeSystem = {
      resourceType: "CodeSystem",
      id: "namaste-codesystem",
      url: "http://namaste.gov.in/fhir/CodeSystem/namaste",
      version: "1.0.0",
      name: "NAMASTECodeSystem",
      title: "National AYUSH Morbidity & Standardized Terminologies Electronic",
      status: "active",
      experimental: false,
      date: new Date().toISOString(),
      publisher: "Ministry of AYUSH, Government of India",
      description: "Standardized terminologies for Ayurveda, Siddha, and Unani disorders",
      purpose: "To provide standardized coding for traditional medicine diagnoses in India",
      copyright: "© 2024 Ministry of AYUSH, Government of India",
      caseSensitive: true,
      valueSet: "http://namaste.gov.in/fhir/ValueSet/namaste",
      hierarchyMeaning: "is-a",
      compositional: false,
      versionNeeded: false,
      content: "complete",
      count: 0,
      filter: [
        {
          code: "system",
          description: "Traditional medicine system",
          operator: "=",
          value: "ayurveda|siddha|unani|yoga|naturopathy|homeopathy"
        },
        {
          code: "category",
          description: "Disorder category",
          operator: "=",
          value: "disorder|symptom|treatment|diagnosis"
        },
        {
          code: "severity",
          description: "Severity level",
          operator: "=",
          value: "mild|moderate|severe|critical"
        }
      ],
      property: [
        {
          code: "system",
          description: "Traditional medicine system",
          type: "code"
        },
        {
          code: "category",
          description: "Disorder category",
          type: "code"
        },
        {
          code: "severity",
          description: "Severity level",
          type: "code"
        },
        {
          code: "symptoms",
          description: "Associated symptoms",
          type: "string"
        },
        {
          code: "treatments",
          description: "Recommended treatments",
          type: "string"
        },
        {
          code: "icd11-tm2-mapping",
          description: "ICD-11 TM2 mapping",
          type: "Coding"
        },
        {
          code: "icd11-biomedicine-mapping",
          description: "ICD-11 Biomedicine mapping",
          type: "Coding"
        },
        {
          code: "who-ayurveda-mapping",
          description: "WHO International Terminologies of Ayurveda mapping",
          type: "Coding"
        }
      ],
      concept: []
    };
  }

  // Add NAMASTE concept to CodeSystem
  addConcept(concept: {
    code: string;
    display: string;
    definition?: string;
    system: 'ayurveda' | 'siddha' | 'unani' | 'yoga' | 'naturopathy' | 'homeopathy';
    category: 'disorder' | 'symptom' | 'treatment' | 'diagnosis';
    severity?: 'mild' | 'moderate' | 'severe' | 'critical';
    symptoms?: string[];
    treatments?: string[];
    icd11Tm2Mapping?: FHIRCoding;
    icd11BiomedicineMapping?: FHIRCoding;
    whoAyurvedaMapping?: FHIRCoding;
  }): void {
    const fhirConcept: FHIRConcept = {
      code: concept.code,
      display: concept.display,
      definition: concept.definition,
      property: [
        {
          code: "system",
          valueCode: concept.system
        },
        {
          code: "category",
          valueCode: concept.category
        }
      ]
    };

    if (concept.severity) {
      fhirConcept.property?.push({
        code: "severity",
        valueCode: concept.severity
      });
    }

    if (concept.symptoms && concept.symptoms.length > 0) {
      fhirConcept.property?.push({
        code: "symptoms",
        valueString: concept.symptoms.join(", ")
      });
    }

    if (concept.treatments && concept.treatments.length > 0) {
      fhirConcept.property?.push({
        code: "treatments",
        valueString: concept.treatments.join(", ")
      });
    }

    if (concept.icd11Tm2Mapping) {
      fhirConcept.property?.push({
        code: "icd11-tm2-mapping",
        valueCoding: concept.icd11Tm2Mapping
      });
    }

    if (concept.icd11BiomedicineMapping) {
      fhirConcept.property?.push({
        code: "icd11-biomedicine-mapping",
        valueCoding: concept.icd11BiomedicineMapping
      });
    }

    if (concept.whoAyurvedaMapping) {
      fhirConcept.property?.push({
        code: "who-ayurveda-mapping",
        valueCoding: concept.whoAyurvedaMapping
      });
    }

    this.codeSystem.concept.push(fhirConcept);
    this.codeSystem.count = this.codeSystem.concept.length;
  }

  // Search concepts by filters
  searchConcepts(filters: {
    system?: string;
    category?: string;
    severity?: string;
    query?: string;
  }): FHIRConcept[] {
    let results = this.codeSystem.concept;

    if (filters.system) {
      results = results.filter(concept => 
        concept.property?.some(prop => 
          prop.code === "system" && prop.valueCode === filters.system
        )
      );
    }

    if (filters.category) {
      results = results.filter(concept => 
        concept.property?.some(prop => 
          prop.code === "category" && prop.valueCode === filters.category
        )
      );
    }

    if (filters.severity) {
      results = results.filter(concept => 
        concept.property?.some(prop => 
          prop.code === "severity" && prop.valueCode === filters.severity
        )
      );
    }

    if (filters.query) {
      const query = filters.query.toLowerCase();
      results = results.filter(concept => 
        concept.display.toLowerCase().includes(query) ||
        concept.definition?.toLowerCase().includes(query) ||
        concept.code.toLowerCase().includes(query)
      );
    }

    return results;
  }

  // Get CodeSystem as FHIR resource
  getCodeSystem(): FHIRCodeSystem {
    return this.codeSystem;
  }

  // Get concept by code
  getConcept(code: string): FHIRConcept | undefined {
    return this.codeSystem.concept.find(concept => concept.code === code);
  }

  // Update concept mappings
  updateConceptMappings(code: string, mappings: {
    icd11Tm2?: FHIRCoding;
    icd11Biomedicine?: FHIRCoding;
    whoAyurveda?: FHIRCoding;
  }): boolean {
    const concept = this.getConcept(code);
    if (!concept) return false;

    if (mappings.icd11Tm2) {
      const existingMapping = concept.property?.find(prop => prop.code === "icd11-tm2-mapping");
      if (existingMapping) {
        existingMapping.valueCoding = mappings.icd11Tm2;
      } else {
        concept.property?.push({
          code: "icd11-tm2-mapping",
          valueCoding: mappings.icd11Tm2
        });
      }
    }

    if (mappings.icd11Biomedicine) {
      const existingMapping = concept.property?.find(prop => prop.code === "icd11-biomedicine-mapping");
      if (existingMapping) {
        existingMapping.valueCoding = mappings.icd11Biomedicine;
      } else {
        concept.property?.push({
          code: "icd11-biomedicine-mapping",
          valueCoding: mappings.icd11Biomedicine
        });
      }
    }

    if (mappings.whoAyurveda) {
      const existingMapping = concept.property?.find(prop => prop.code === "who-ayurveda-mapping");
      if (existingMapping) {
        existingMapping.valueCoding = mappings.whoAyurveda;
      } else {
        concept.property?.push({
          code: "who-ayurveda-mapping",
          valueCoding: mappings.whoAyurveda
        });
      }
    }

    return true;
  }
}

