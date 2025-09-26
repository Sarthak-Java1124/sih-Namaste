import { NextRequest, NextResponse } from 'next/server';
import { EMRIntegrationService } from '../../../lib/services/emr-integration';

export async function GET(request: NextRequest) {
  try {
    const emrService = EMRIntegrationService.getInstance();
    const status = await emrService.initializeIntegrations();
    
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;
    
    const emrService = EMRIntegrationService.getInstance();
    
    switch (action) {
      case 'search-diagnoses':
        const searchResult = await emrService.searchDiagnoses(data.filters);
        return NextResponse.json(searchResult);
        
      case 'create-diagnosis':
        const diagnosisResult = await emrService.createIntegratedDiagnosis(
          data.patientId,
          data.symptoms,
          data.traditionalMedicineSystem
        );
        return NextResponse.json(diagnosisResult);
        
      case 'generate-treatment':
        const treatmentResult = await emrService.generateTreatmentPlan(
          data.diagnosisIds,
          data.patientId
        );
        return NextResponse.json(treatmentResult);
        
      case 'create-emr-record':
        const emrResult = await emrService.createEMRRecord(data.patientId, data.recordData);
        return NextResponse.json(emrResult);
        
      case 'export-fhir':
        const fhirResult = await emrService.exportToFHIR(data.emrRecord);
        return NextResponse.json(fhirResult);
        
      default:
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid action',
            timestamp: new Date().toISOString()
          },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

