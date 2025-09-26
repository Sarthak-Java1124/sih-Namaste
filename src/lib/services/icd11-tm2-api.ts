// ICD-11 Traditional Medicine Module 2 (TM2) API Integration Service

import axios from 'axios';
import { ICD11TM2Code, ICD11Symptom, ICD11Treatment, APIResponse, PaginatedResponse, SearchFilters } from '../types/medical';

const ICD11_TM2_BASE_URL = process.env.ICD11_TM2_API_URL || 'https://api.icd11.org/tm2/v1';
const API_KEY = process.env.ICD11_TM2_API_KEY || 'demo-key';

const icd11Client = axios.create({
  baseURL: ICD11_TM2_BASE_URL,
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
});

export class ICD11TM2APIService {
  // Search for ICD-11 TM2 codes
  static async searchCodes(filters: SearchFilters): Promise<APIResponse<PaginatedResponse<ICD11TM2Code>>> {
    try {
      // Mock response for prototype - in production, this would be a real API call
      let filteredCodes = [...mockICD11TM2Data.codes];
      
      if (filters.query) {
        const query = filters.query.toLowerCase();
        filteredCodes = filteredCodes.filter(c => 
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.code.toLowerCase().includes(query)
        );
      }
      
      if (filters.category) {
        filteredCodes = filteredCodes.filter(c => c.category === filters.category);
      }
      
      if (filters.system) {
        filteredCodes = filteredCodes.filter(c => c.traditionalMedicineSystem === filters.system);
      }
      
      if (filters.severity) {
        filteredCodes = filteredCodes.filter(c => c.severity === filters.severity);
      }

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;
      const paginatedData = filteredCodes.slice(offset, offset + limit);

      const mockResponse: PaginatedResponse<ICD11TM2Code> = {
        data: paginatedData,
        pagination: {
          page,
          limit,
          total: filteredCodes.length,
          totalPages: Math.ceil(filteredCodes.length / limit)
        }
      };

      return {
        success: true,
        data: mockResponse,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get specific ICD-11 TM2 code by ID
  static async getCode(id: string): Promise<APIResponse<ICD11TM2Code>> {
    try {
      // Mock response for prototype
      const code = mockICD11TM2Data.codes.find(c => c.id === id);
      
      if (!code) {
        return {
          success: false,
          error: 'Code not found',
          timestamp: new Date().toISOString(),
        };
      }
      
      return {
        success: true,
        data: code,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get symptoms for a specific code
  static async getSymptoms(codeId: string): Promise<APIResponse<ICD11Symptom[]>> {
    try {
      // Mock response for prototype
      const code = mockICD11TM2Data.codes.find(c => c.id === codeId);
      
      if (!code) {
        return {
          success: false,
          error: 'Code not found',
          timestamp: new Date().toISOString(),
        };
      }
      
      return {
        success: true,
        data: code.symptoms,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get treatments for a specific code
  static async getTreatments(codeId: string): Promise<APIResponse<ICD11Treatment[]>> {
    try {
      // Mock response for prototype
      const code = mockICD11TM2Data.codes.find(c => c.id === codeId);
      
      if (!code) {
        return {
          success: false,
          error: 'Code not found',
          timestamp: new Date().toISOString(),
        };
      }
      
      return {
        success: true,
        data: code.treatments,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get all available traditional medicine systems
  static async getTraditionalMedicineSystems(): Promise<APIResponse<string[]>> {
    try {
      // Mock response for prototype
      const systems = ['Ayurveda', 'Traditional Chinese Medicine', 'Unani', 'Siddha', 'Homeopathy'];
      
      return {
        success: true,
        data: systems,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get categories
  static async getCategories(): Promise<APIResponse<string[]>> {
    try {
      // Mock response for prototype
      const categories = ['Energy Disorders', 'Dosha Imbalance', 'Deficiency Syndromes', 'Excess Syndromes'];
      
      return {
        success: true,
        data: categories,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Validate ICD-11 TM2 code
  static async validateCode(code: string): Promise<APIResponse<boolean>> {
    try {
      // Mock response for prototype
      const isValid = mockICD11TM2Data.codes.some(c => c.code === code);
      
      return {
        success: true,
        data: isValid,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get system status
  static async getSystemStatus(): Promise<APIResponse<{ status: string; version: string; lastSync: string }>> {
    try {
      // Mock response for prototype - in production, this would be a real API call
      const mockResponse = {
        status: 'active',
        version: '2.0.0',
        lastSync: new Date().toISOString()
      };
      
      return {
        success: true,
        data: mockResponse,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Cross-reference with allopathic codes
  static async getCrossReference(tm2Code: string): Promise<APIResponse<{ allopathicCode: string; description: string }[]>> {
    try {
      const response = await icd11Client.get(`/cross-reference/${tm2Code}`);
      
      return {
        success: true,
        data: response.data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('ICD-11 TM2 API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }
}

// Mock data for development/demo purposes
export const mockICD11TM2Data = {
  codes: [
    {
      id: '1',
      code: 'TM2-001',
      title: 'Traditional Chinese Medicine - Qi Deficiency',
      name: 'Traditional Chinese Medicine - Qi Deficiency',
      description: 'Deficiency of vital energy affecting organ systems',
      category: 'Energy Disorders',
      subcategory: 'Deficiency Syndromes',
      traditionalMedicineSystem: 'Traditional Chinese Medicine' as const,
      severity: 'moderate' as const,
      type: 'primary' as const,
      system: 'icd11-tm2' as const,
      confidence: 'high' as const,
      symptoms: [
        {
          id: '1',
          code: 'TM2-SYM-001',
          name: 'Fatigue',
          description: 'General lack of energy and tiredness',
          severity: 'moderate' as const,
          frequency: 'frequent' as const,
          duration: 'Chronic',
        },
        {
          id: '2',
          code: 'TM2-SYM-002',
          name: 'Weakness',
          description: 'Physical and mental weakness',
          severity: 'mild' as const,
          frequency: 'constant' as const,
          duration: 'Chronic',
        },
      ],
      treatments: [
        {
          id: '1',
          code: 'TM2-TRT-001',
          name: 'Ginseng Decoction',
          description: 'Traditional herbal preparation to tonify Qi',
          category: 'pharmacological' as const,
          traditionalMedicineSystem: 'Traditional Chinese Medicine',
          dosage: '200ml twice daily',
          duration: '4-6 weeks',
          effectiveness: 'high' as const,
          sideEffects: ['Insomnia if taken late', 'Mild digestive upset'],
        },
      ],
      relatedConditions: ['TM2-002', 'TM2-003'],
      createdAt: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      code: 'TM2-002',
      title: 'Ayurveda - Pitta Imbalance',
      name: 'Ayurveda - Pitta Imbalance',
      description: 'Excess of Pitta dosha causing inflammatory conditions',
      category: 'Dosha Imbalance',
      subcategory: 'Pitta Disorders',
      traditionalMedicineSystem: 'Ayurveda' as const,
      severity: 'severe' as const,
      type: 'primary' as const,
      system: 'icd11-tm2' as const,
      confidence: 'high' as const,
      symptoms: [
        {
          id: '3',
          code: 'TM2-SYM-003',
          name: 'Inflammation',
          description: 'Inflammatory response in various body parts',
          severity: 'severe' as const,
          frequency: 'frequent' as const,
          duration: 'Acute to Chronic',
        },
      ],
      treatments: [
        {
          id: '2',
          code: 'TM2-TRT-002',
          name: 'Cooling Herbs',
          description: 'Herbs with cooling properties to balance Pitta',
          category: 'pharmacological' as const,
          traditionalMedicineSystem: 'Ayurveda',
          dosage: 'As directed',
          duration: '2-4 weeks',
          effectiveness: 'high' as const,
          sideEffects: ['Mild cooling sensation'],
        },
      ],
      relatedConditions: ['TM2-001', 'TM2-004'],
      createdAt: '2024-01-01T00:00:00Z',
    },
  ],
};

