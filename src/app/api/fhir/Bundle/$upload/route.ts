import { NextRequest, NextResponse } from 'next/server';
import { TerminologyMicroService } from '../../../../../lib/services/terminology-service';

const terminologyService = new TerminologyMicroService({
  namasteApiUrl: process.env.NAMASTE_API_URL || 'https://api.namaste.gov.in/v1',
  icd11ApiUrl: process.env.ICD11_API_URL || 'https://id.who.int/icd/api',
  whoAyurvedaApiUrl: process.env.WHO_AYURVEDA_API_URL || 'https://api.who.int/ayurveda',
  abhaAuthUrl: process.env.ABHA_AUTH_URL || 'https://auth.abha.gov.in',
  auditLogUrl: process.env.AUDIT_LOG_URL || 'https://audit.health.gov.in'
});

// POST /api/fhir/Bundle/$upload - FHIR Bundle upload for double coding
export async function POST(request: NextRequest) {
  try {
    // Check for ABHA OAuth 2.0 token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'forbidden',
            details: {
              text: 'ABHA OAuth 2.0 token required'
            }
          }]
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { bundle, patientId, consentId, version } = body;

    // Validate required parameters
    if (!bundle || !patientId || !consentId || !version) {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'required',
            details: {
              text: 'Missing required parameters: bundle, patientId, consentId, version'
            }
          }]
        },
        { status: 400 }
      );
    }

    // Validate FHIR Bundle structure
    if (bundle.resourceType !== 'Bundle') {
      return NextResponse.json(
        {
          resourceType: 'OperationOutcome',
          issue: [{
            severity: 'error',
            code: 'invalid',
            details: {
              text: 'Invalid FHIR Bundle structure'
            }
          }]
        },
        { status: 400 }
      );
    }

    // Process bundle upload
    const uploadResult = await terminologyService.uploadFHIRBundle({
      bundle,
      patientId,
      consentId,
      version
    });

    // Return result in FHIR Parameters format
    const parameters = {
      resourceType: 'Parameters',
      parameter: [
        {
          name: 'success',
          valueBoolean: uploadResult.success
        },
        {
          name: 'bundleId',
          valueString: uploadResult.bundleId
        },
        {
          name: 'processedResources',
          valueInteger: uploadResult.processedResources
        },
        {
          name: 'auditId',
          valueString: uploadResult.auditId
        },
        ...uploadResult.errors.map((error, index) => ({
          name: 'error',
          valueString: error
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

