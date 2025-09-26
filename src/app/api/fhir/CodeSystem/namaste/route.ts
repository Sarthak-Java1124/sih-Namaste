import { NextRequest, NextResponse } from 'next/server';
import { TerminologyMicroService } from '../../../../../lib/services/terminology-service';

const terminologyService = new TerminologyMicroService({
  namasteApiUrl: process.env.NAMASTE_API_URL || 'https://api.namaste.gov.in/v1',
  icd11ApiUrl: process.env.ICD11_API_URL || 'https://id.who.int/icd/api',
  whoAyurvedaApiUrl: process.env.WHO_AYURVEDA_API_URL || 'https://api.who.int/ayurveda',
  abhaAuthUrl: process.env.ABHA_AUTH_URL || 'https://auth.abha.gov.in',
  auditLogUrl: process.env.AUDIT_LOG_URL || 'https://audit.health.gov.in'
});

// GET /api/fhir/CodeSystem/namaste - Get NAMASTE CodeSystem
export async function GET(request: NextRequest) {
  try {
    const codeSystem = terminologyService.getCodeSystem();
    
    return NextResponse.json(codeSystem, {
      headers: {
        'Content-Type': 'application/fhir+json',
        'Cache-Control': 'public, max-age=3600'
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

