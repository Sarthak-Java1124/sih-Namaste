import { NextRequest, NextResponse } from 'next/server';
import { TerminologyMicroService } from '../../../../../../lib/services/terminology-service';

const terminologyService = new TerminologyMicroService({
  namasteApiUrl: process.env.NAMASTE_API_URL || 'https://api.namaste.gov.in/v1',
  icd11ApiUrl: process.env.ICD11_API_URL || 'https://id.who.int/icd/api',
  whoAyurvedaApiUrl: process.env.WHO_AYURVEDA_API_URL || 'https://api.who.int/ayurveda',
  abhaAuthUrl: process.env.ABHA_AUTH_URL || 'https://auth.abha.gov.in',
  auditLogUrl: process.env.AUDIT_LOG_URL || 'https://audit.health.gov.in'
});

// POST /api/fhir/ConceptMap/namaste-to-icd11/$translate - Translation operation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sourceCode, sourceSystem, targetSystem } = body;

    // Validate required parameters
    if (!sourceCode || !sourceSystem || !targetSystem) {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'required',
            details: {
              text: 'Missing required parameters: sourceCode, sourceSystem, targetSystem'
            }
          }]
        },
        { status: 400 }
      );
    }

    // Validate source and target systems
    const validSystems = ['namaste', 'icd11-tm2', 'icd11-biomedicine'];
    if (!validSystems.includes(sourceSystem) || !validSystems.includes(targetSystem)) {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'invalid',
            details: {
              text: 'Invalid system. Must be one of: namaste, icd11-tm2, icd11-biomedicine'
            }
          }]
        },
        { status: 400 }
      );
    }

    // Perform translation
    const translationResult = await terminologyService.translate({
      sourceCode,
      sourceSystem: sourceSystem as 'namaste' | 'icd11-tm2' | 'icd11-biomedicine',
      targetSystem: targetSystem as 'namaste' | 'icd11-tm2' | 'icd11-biomedicine'
    });

    // Convert to FHIR Parameters format
    const parameters = {
      resourceType: 'Parameters',
      parameter: [
        {
          name: 'result',
          valueBoolean: translationResult.targetMappings.length > 0
        },
        {
          name: 'message',
          valueString: translationResult.targetMappings.length > 0 
            ? `Found ${translationResult.targetMappings.length} mapping(s)`
            : 'No mappings found'
        },
        {
          name: 'sourceCode',
          valueString: translationResult.sourceCode
        },
        {
          name: 'sourceSystem',
          valueString: translationResult.sourceSystem
        },
        ...translationResult.targetMappings.map((mapping, index) => ({
          name: 'target',
          part: [
            {
              name: 'code',
              valueString: mapping.code
            },
            {
              name: 'display',
              valueString: mapping.display
            },
            {
              name: 'equivalence',
              valueString: mapping.equivalence
            },
            {
              name: 'confidence',
              valueDecimal: mapping.confidence
            }
          ]
        }))
      ]
    };

    return NextResponse.json(parameters, {
      headers: {
        'Content-Type': 'application/fhir+json',
        'Cache-Control': 'no-cache'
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

