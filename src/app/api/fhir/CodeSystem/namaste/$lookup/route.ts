import { NextRequest, NextResponse } from 'next/server';
import { TerminologyMicroService } from '../../../../../../lib/services/terminology-service';

const terminologyService = new TerminologyMicroService({
  namasteApiUrl: process.env.NAMASTE_API_URL || 'https://api.namaste.gov.in/v1',
  icd11ApiUrl: process.env.ICD11_API_URL || 'https://id.who.int/icd/api',
  whoAyurvedaApiUrl: process.env.WHO_AYURVEDA_API_URL || 'https://api.who.int/ayurveda',
  abhaAuthUrl: process.env.ABHA_AUTH_URL || 'https://auth.abha.gov.in',
  auditLogUrl: process.env.AUDIT_LOG_URL || 'https://audit.health.gov.in'
});

// GET /api/fhir/CodeSystem/namaste/$lookup - Auto-complete value-set lookup
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract search parameters
    const query = searchParams.get('query') || undefined;
    const system = searchParams.get('system') as 'ayurveda' | 'siddha' | 'unani' | 'yoga' | 'naturopathy' | 'homeopathy' | undefined;
    const category = searchParams.get('category') as 'disorder' | 'symptom' | 'treatment' | 'diagnosis' | undefined;
    const severity = searchParams.get('severity') as 'mild' | 'moderate' | 'severe' | 'critical' | undefined;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Validate parameters
    if (limit > 100) {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'invalid',
            details: {
              text: 'Limit cannot exceed 100'
            }
          }]
        },
        { status: 400 }
      );
    }

    // Search concepts
    const searchResponse = await terminologyService.searchConcepts({
      query,
      system,
      category,
      severity,
      limit,
      offset
    });

    // Convert to FHIR ValueSet format
    const valueSet = {
      resourceType: 'ValueSet',
      id: 'namaste-valueset',
      url: 'http://namaste.gov.in/fhir/ValueSet/namaste',
      version: '1.0.0',
      name: 'NAMASTEValueSet',
      title: 'NAMASTE Value Set',
      status: 'active',
      experimental: false,
      date: new Date().toISOString(),
      publisher: 'Ministry of AYUSH, Government of India',
      description: 'Value set containing NAMASTE concepts',
      compose: {
        include: [{
          system: 'http://namaste.gov.in/fhir/CodeSystem/namaste',
          concept: searchResponse.concepts.map(concept => ({
            code: concept.code,
            display: concept.display
          }))
        }]
      },
      expansion: {
        identifier: `namaste-expansion-${Date.now()}`,
        timestamp: new Date().toISOString(),
        total: searchResponse.total,
        offset: searchResponse.offset,
        parameter: [
          {
            name: 'query',
            valueString: query || ''
          },
          {
            name: 'system',
            valueString: system || ''
          },
          {
            name: 'category',
            valueString: category || ''
          },
          {
            name: 'severity',
            valueString: severity || ''
          }
        ],
        contains: searchResponse.concepts.map(concept => ({
          system: 'http://namaste.gov.in/fhir/CodeSystem/namaste',
          code: concept.code,
          display: concept.display,
          property: concept.property?.map(prop => ({
            code: prop.code,
            valueCode: prop.valueCode,
            valueString: prop.valueString,
            valueCoding: prop.valueCoding
          }))
        }))
      }
    };

    return NextResponse.json(valueSet, {
      headers: {
        'Content-Type': 'application/fhir+json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        resourceType: 'OperationOutcome',
        issue: [{
          severity: 'error',
          code: 'exception',
          details: {
            text: error instanceof Error ? error.message : 'Unknown error'
          }
        }]
      },
      { status: 500 }
    );
  }
}

