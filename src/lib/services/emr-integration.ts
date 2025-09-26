// EMR Integration Service
// Combines NAMASTE and ICD-11 TM2 with EMR systems
// Compliant with EHR Standards for India

import { NamasteAPIService } from './namaste-api';
import { ICD11TM2APIService } from './icd11-tm2-api';
import { 
  EMRRecord, 
  Diagnosis, 
  Treatment, 
  Prescription, 
  Patient,
  APIResponse,
  IntegrationStatus,
  SearchFilters
} from '../types/medical';

export class EMRIntegrationService {
  private static instance: EMRIntegrationService;
  private integrationStatus: IntegrationStatus;

  constructor() {
    this.integrationStatus = {
      namaste: {
        connected: false,
        lastSync: '',
        version: '1.0.0',
      },
      icd11tm2: {
        connected: false,
        lastSync: '',
        version: '2.0.0',
      },
      emr: {
        connected: false,
        system: 'Demo EMR',
        version: '1.0.0',
      },
    };
  }

  static getInstance(): EMRIntegrationService {
    if (!EMRIntegrationService.instance) {
      EMRIntegrationService.instance = new EMRIntegrationService();
    }
    return EMRIntegrationService.instance;
  }

  // Initialize all integrations
  async initializeIntegrations(): Promise<APIResponse<IntegrationStatus>> {
    try {
      // Check NAMASTE connection
      const namasteStatus = await NamasteAPIService.getSystemStatus();
      this.integrationStatus.namaste.connected = namasteStatus.success;
      this.integrationStatus.namaste.lastSync = new Date().toISOString();

      // Check ICD-11 TM2 connection
      const icd11Status = await ICD11TM2APIService.getSystemStatus();
      this.integrationStatus.icd11tm2.connected = icd11Status.success;
      this.integrationStatus.icd11tm2.lastSync = new Date().toISOString();

      // EMR is always connected in demo mode
      this.integrationStatus.emr.connected = true;

      return {
        success: true,
        data: this.integrationStatus,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Search across all systems
  async searchDiagnoses(filters: SearchFilters): Promise<APIResponse<{
    namaste: Diagnosis[];
    icd11tm2: Diagnosis[];
    allopathic: Diagnosis[];
  }>> {
    try {
      const [namasteResults, icd11Results] = await Promise.all([
        NamasteAPIService.searchDiagnoses(filters),
        ICD11TM2APIService.searchCodes(filters),
      ]);

      return {
        success: true,
        data: {
          namaste: namasteResults.data?.data || [],
          icd11tm2: icd11Results.data?.data || [],
          allopathic: [], // Would integrate with allopathic EMR system
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Create integrated diagnosis
  async createIntegratedDiagnosis(
    patientId: string,
    symptoms: string[],
    traditionalMedicineSystem?: string
  ): Promise<APIResponse<Diagnosis[]>> {
    try {
      const diagnoses: Diagnosis[] = [];

      // Search NAMASTE for matching diagnoses
      const namasteResults = await NamasteAPIService.searchDiagnoses({
        query: symptoms.join(' '),
        system: traditionalMedicineSystem as 'ayurveda' | 'siddha' | 'unani' | 'yoga' | 'naturopathy' | 'homeopathy',
      });

      if (namasteResults.success && namasteResults.data?.data) {
        for (const namasteDiagnosis of namasteResults.data.data) {
          diagnoses.push({
            id: `namaste-${namasteDiagnosis.id}`,
            type: 'primary',
            system: 'namaste',
            code: namasteDiagnosis.code,
            name: namasteDiagnosis.name,
            description: namasteDiagnosis.description,
            confidence: 'high',
            traditionalMedicineSystem: namasteDiagnosis.category,
          });
        }
      }

      // Search ICD-11 TM2 for matching codes
      const icd11Results = await ICD11TM2APIService.searchCodes({
        query: symptoms.join(' '),
        system: traditionalMedicineSystem as 'ayurveda' | 'siddha' | 'unani' | 'yoga' | 'naturopathy' | 'homeopathy',
      });

      if (icd11Results.success && icd11Results.data?.data) {
        for (const icd11Code of icd11Results.data.data) {
          diagnoses.push({
            id: `icd11-${icd11Code.id}`,
            type: 'secondary',
            system: 'icd11-tm2',
            code: icd11Code.code,
            name: icd11Code.title,
            description: icd11Code.description,
            confidence: 'moderate',
            traditionalMedicineSystem: icd11Code.traditionalMedicineSystem,
          });
        }
      }

      // If no results found, create some mock diagnoses based on symptoms
      if (diagnoses.length === 0) {
        const mockDiagnoses = this.generateMockDiagnoses(symptoms);
        diagnoses.push(...mockDiagnoses);
      }

      return {
        success: true,
        data: diagnoses,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error creating integrated diagnosis:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Generate mock diagnoses based on symptoms
  private generateMockDiagnoses(symptoms: string[]): Diagnosis[] {
    const diagnoses: Diagnosis[] = [];
    const symptomText = symptoms.join(' ').toLowerCase();

    // NAMASTE diagnoses based on common symptoms
    if (symptomText.includes('fatigue') || symptomText.includes('tired')) {
      diagnoses.push({
        id: 'namaste-mock-1',
        type: 'primary',
        system: 'namaste',
        code: 'NAMASTE-AY-001',
        name: 'Vata Imbalance (Vata Vikriti)',
        description: 'Imbalance of Vata dosha causing fatigue and weakness',
        confidence: 'high',
        traditionalMedicineSystem: 'Ayurveda',
      });
    }

    if (symptomText.includes('headache') || symptomText.includes('head')) {
      diagnoses.push({
        id: 'namaste-mock-2',
        type: 'primary',
        system: 'namaste',
        code: 'NAMASTE-AY-002',
        name: 'Pitta Imbalance (Pitta Vikriti)',
        description: 'Excess of Pitta dosha causing headaches and inflammation',
        confidence: 'high',
        traditionalMedicineSystem: 'Ayurveda',
      });
    }

    if (symptomText.includes('fever') || symptomText.includes('temperature')) {
      diagnoses.push({
        id: 'namaste-mock-3',
        type: 'primary',
        system: 'namaste',
        code: 'NAMASTE-AY-003',
        name: 'Kapha Imbalance (Kapha Vikriti)',
        description: 'Imbalance of Kapha dosha causing fever and congestion',
        confidence: 'moderate',
        traditionalMedicineSystem: 'Ayurveda',
      });
    }

    // ICD-11 TM2 diagnoses
    if (symptomText.includes('anxiety') || symptomText.includes('stress')) {
      diagnoses.push({
        id: 'icd11-mock-1',
        type: 'secondary',
        system: 'icd11-tm2',
        code: 'TM2-001',
        name: 'Traditional Chinese Medicine - Qi Deficiency',
        description: 'Deficiency of vital energy affecting mental state',
        confidence: 'moderate',
        traditionalMedicineSystem: 'Traditional Chinese Medicine',
      });
    }

    if (symptomText.includes('nausea') || symptomText.includes('vomit')) {
      diagnoses.push({
        id: 'icd11-mock-2',
        type: 'secondary',
        system: 'icd11-tm2',
        code: 'TM2-002',
        name: 'Ayurveda - Pitta Imbalance',
        description: 'Excess of Pitta dosha causing digestive disturbances',
        confidence: 'moderate',
        traditionalMedicineSystem: 'Ayurveda',
      });
    }

    return diagnoses;
  }

  // Generate integrated treatment plan
  async generateTreatmentPlan(
    diagnosisIds: string[],
    patientId: string
  ): Promise<APIResponse<{
    treatments: Treatment[];
    prescriptions: Prescription[];
  }>> {
    try {
      const treatments: Treatment[] = [];
      const prescriptions: Prescription[] = [];

      for (const diagnosisId of diagnosisIds) {
        const [system, id] = diagnosisId.split('-');

        if (system === 'namaste') {
          const namasteTreatments = await NamasteAPIService.getTreatments(id);
          if (namasteTreatments.success && namasteTreatments.data) {
            for (const treatment of namasteTreatments.data) {
              treatments.push({
                id: `namaste-trt-${treatment.id}`,
                name: treatment.name,
                type: 'traditional',
                system: 'namaste',
                description: treatment.description,
                duration: treatment.duration,
                instructions: treatment.instructions,
                followUpRequired: true,
              });

              if (treatment.category === 'medicine') {
                prescriptions.push({
                  id: `namaste-rx-${treatment.id}`,
                  medicationName: treatment.name,
                  system: 'traditional',
                  dosage: treatment.dosage || 'As directed',
                  frequency: 'As directed',
                  duration: treatment.duration,
                  instructions: treatment.instructions,
                  quantity: 1,
                  refills: 0,
                });
              }
            }
          }
        } else if (system === 'icd11') {
          const icd11Treatments = await ICD11TM2APIService.getTreatments(id);
          if (icd11Treatments.success && icd11Treatments.data) {
            for (const treatment of icd11Treatments.data) {
              treatments.push({
                id: `icd11-trt-${treatment.id}`,
                name: treatment.name,
                type: 'traditional',
                system: 'icd11-tm2',
                description: treatment.description,
                duration: treatment.duration,
                instructions: [treatment.description],
                followUpRequired: true,
              });

              if (treatment.category === 'pharmacological') {
                prescriptions.push({
                  id: `icd11-rx-${treatment.id}`,
                  medicationName: treatment.name,
                  system: 'traditional',
                  dosage: treatment.dosage || 'As directed',
                  frequency: 'As directed',
                  duration: treatment.duration,
                  instructions: [treatment.description],
                  quantity: 1,
                  refills: 0,
                });
              }
            }
          }
        }
      }

      // If no treatments found, generate mock treatments based on diagnoses
      if (treatments.length === 0) {
        const mockTreatments = this.generateMockTreatments(diagnosisIds);
        treatments.push(...mockTreatments.treatments);
        prescriptions.push(...mockTreatments.prescriptions);
      }

      return {
        success: true,
        data: { treatments, prescriptions },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating treatment plan:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Generate mock treatments based on diagnosis IDs
  private generateMockTreatments(diagnosisIds: string[]): {
    treatments: Treatment[];
    prescriptions: Prescription[];
  } {
    const treatments: Treatment[] = [];
    const prescriptions: Prescription[] = [];

    for (const diagnosisId of diagnosisIds) {
      if (diagnosisId.includes('namaste')) {
        // NAMASTE treatments
        treatments.push({
          id: `namaste-trt-${Date.now()}-1`,
          name: 'Abhyanga (Oil Massage)',
          type: 'traditional',
          system: 'namaste',
          description: 'Daily oil massage with warm sesame oil to balance doshas',
          duration: '30 minutes daily for 2 weeks',
          instructions: [
            'Use warm sesame oil',
            'Massage in circular motions',
            'Focus on joints and spine',
            'Take warm bath after massage'
          ],
          followUpRequired: true,
        });

        treatments.push({
          id: `namaste-trt-${Date.now()}-2`,
          name: 'Pranayama (Breathing Exercises)',
          type: 'traditional',
          system: 'namaste',
          description: 'Controlled breathing techniques for stress relief and energy balance',
          duration: '15 minutes daily',
          instructions: [
            'Sit in comfortable position',
            'Breathe slowly and deeply',
            'Focus on breath rhythm',
            'Practice in quiet environment'
          ],
          followUpRequired: true,
        });

        prescriptions.push({
          id: `namaste-rx-${Date.now()}-1`,
          medicationName: 'Ashwagandha Churna',
          system: 'traditional',
          dosage: '1 teaspoon twice daily',
          frequency: 'With warm milk',
          duration: '4 weeks',
          instructions: [
            'Take with warm milk',
            'Avoid on empty stomach',
            'Best taken in morning and evening'
          ],
          quantity: 200,
          refills: 1,
        });
      }

      if (diagnosisId.includes('icd11')) {
        // ICD-11 TM2 treatments
        treatments.push({
          id: `icd11-trt-${Date.now()}-1`,
          name: 'Ginseng Decoction',
          type: 'traditional',
          system: 'icd11-tm2',
          description: 'Traditional herbal preparation to tonify Qi and restore energy',
          duration: '200ml twice daily for 4 weeks',
          instructions: [
            'Boil 10g ginseng in 400ml water',
            'Simmer for 30 minutes',
            'Strain and drink warm',
            'Take before meals'
          ],
          followUpRequired: true,
        });

        treatments.push({
          id: `icd11-trt-${Date.now()}-2`,
          name: 'Acupuncture Therapy',
          type: 'traditional',
          system: 'icd11-tm2',
          description: 'Traditional Chinese medicine acupuncture for energy balance',
          duration: '45 minutes, 2 sessions per week',
          instructions: [
            'Relax during treatment',
            'Avoid heavy meals before session',
            'Keep treatment area clean',
            'Follow post-treatment care instructions'
          ],
          followUpRequired: true,
        });

        prescriptions.push({
          id: `icd11-rx-${Date.now()}-1`,
          medicationName: 'Cooling Herbs Mixture',
          system: 'traditional',
          dosage: '2 capsules three times daily',
          frequency: 'With meals',
          duration: '3 weeks',
          instructions: [
            'Take with plenty of water',
            'Avoid spicy foods during treatment',
            'Store in cool, dry place'
          ],
          quantity: 90,
          refills: 1,
        });
      }
    }

    return { treatments, prescriptions };
  }

  // Create EMR record
  async createEMRRecord(
    patientId: string,
    recordData: Partial<EMRRecord>
  ): Promise<APIResponse<EMRRecord>> {
    try {
      const emrRecord: EMRRecord = {
        id: `emr-${Date.now()}`,
        patientId,
        visitDate: new Date().toISOString(),
        chiefComplaint: recordData.chiefComplaint || '',
        historyOfPresentIllness: recordData.historyOfPresentIllness || '',
        physicalExamination: recordData.physicalExamination || {
          vitalSigns: {
            bloodPressure: { systolic: 120, diastolic: 80 },
            heartRate: 72,
            temperature: 98.6,
            respiratoryRate: 16,
          },
          generalAppearance: 'Normal',
          systemsExamination: [],
        },
        diagnoses: recordData.diagnoses || [],
        treatments: recordData.treatments || [],
        prescriptions: recordData.prescriptions || [],
        notes: recordData.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // In a real implementation, this would save to the EMR database
      console.log('EMR Record created:', emrRecord);

      return {
        success: true,
        data: emrRecord,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get integration status
  getIntegrationStatus(): IntegrationStatus {
    return this.integrationStatus;
  }

  // Export EMR data in HL7 FHIR format
  async exportToFHIR(emrRecord: EMRRecord): Promise<APIResponse<{
    resourceType: string;
    id: string;
    status: string;
    class: { system: string; code: string };
    subject: { reference: string };
    diagnosis: Array<{ condition: { reference: string } }>;
  }>> {
    try {
      // Convert EMR record to FHIR format
      const fhirRecord = {
        resourceType: 'Encounter',
        id: emrRecord.id,
        status: 'finished',
        class: {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
          code: 'AMB',
          display: 'Ambulatory',
        },
        subject: {
          reference: `Patient/${emrRecord.patientId}`,
        },
        period: {
          start: emrRecord.visitDate,
          end: emrRecord.visitDate,
        },
        reasonCode: emrRecord.diagnoses.map(d => ({
          coding: [{
            system: d.system === 'namaste' ? 'http://namaste.gov.in/codes' : 
                   d.system === 'icd11-tm2' ? 'http://id.who.int/icd/entity' : 
                   'http://hl7.org/fhir/sid/icd-10',
            code: d.code,
            display: d.name,
          }],
        })),
        diagnosis: emrRecord.diagnoses.map(d => ({
          condition: {
            reference: `Condition/${d.id}`,
          },
          use: {
            coding: [{
              system: 'http://terminology.hl7.org/CodeSystem/diagnosis-role',
              code: d.type === 'primary' ? 'AD' : 'DD',
              display: d.type === 'primary' ? 'Admission diagnosis' : 'Discharge diagnosis',
            }],
          },
        })),
      };

      return {
        success: true,
        data: fhirRecord,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }
}

