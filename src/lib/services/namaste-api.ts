// NAMASTE API Integration Service
// National AYUSH Mission for Traditional Medicine

import axios from 'axios';
import { NamasteDiagnosis, NamasteTreatment, APIResponse, PaginatedResponse, SearchFilters } from '../types/medical';

const NAMASTE_BASE_URL = process.env.NAMASTE_API_URL || 'https://api.namaste.gov.in/v1';
const API_KEY = process.env.NAMASTE_API_KEY || 'demo-key';

const namasteClient = axios.create({
  baseURL: NAMASTE_BASE_URL,
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
});

export class NamasteAPIService {
  // Search for NAMASTE diagnoses
  static async searchDiagnoses(filters: SearchFilters): Promise<APIResponse<PaginatedResponse<NamasteDiagnosis>>> {
    try {
      // Mock response for prototype - in production, this would be a real API call
      let filteredDiagnoses = [...mockNamasteData.diagnoses];
      
      if (filters.query) {
        const query = filters.query.toLowerCase();
        filteredDiagnoses = filteredDiagnoses.filter(d => 
          d.name.toLowerCase().includes(query) ||
          d.description.toLowerCase().includes(query) ||
          d.code.toLowerCase().includes(query)
        );
      }
      
      if (filters.category) {
        filteredDiagnoses = filteredDiagnoses.filter(d => d.category === filters.category);
      }
      
      if (filters.severity) {
        filteredDiagnoses = filteredDiagnoses.filter(d => d.severity === filters.severity);
      }

      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;
      const paginatedData = filteredDiagnoses.slice(offset, offset + limit);

      const mockResponse: PaginatedResponse<NamasteDiagnosis> = {
        data: paginatedData,
        pagination: {
          page,
          limit,
          total: filteredDiagnoses.length,
          totalPages: Math.ceil(filteredDiagnoses.length / limit)
        }
      };

      return {
        success: true,
        data: mockResponse,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get specific NAMASTE diagnosis by ID
  static async getDiagnosis(id: string): Promise<APIResponse<NamasteDiagnosis>> {
    try {
      // Mock response for prototype
      const diagnosis = mockNamasteData.diagnoses.find(d => d.id === id);
      
      if (!diagnosis) {
        return {
          success: false,
          error: 'Diagnosis not found',
          timestamp: new Date().toISOString(),
        };
      }
      
      return {
        success: true,
        data: diagnosis,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get treatments for a specific diagnosis
  static async getTreatments(diagnosisId: string): Promise<APIResponse<NamasteTreatment[]>> {
    try {
      // Mock response for prototype
      const diagnosis = mockNamasteData.diagnoses.find(d => d.id === diagnosisId);
      
      if (!diagnosis) {
        return {
          success: false,
          error: 'Diagnosis not found',
          timestamp: new Date().toISOString(),
        };
      }
      
      return {
        success: true,
        data: diagnosis.treatments,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Get all available categories
  static async getCategories(): Promise<APIResponse<string[]>> {
    try {
      // Mock response for prototype
      const categories = ['Ayurveda', 'Yoga', 'Naturopathy', 'Unani', 'Siddha', 'Homeopathy'];
      
      return {
        success: true,
        data: categories,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Validate diagnosis code
  static async validateCode(code: string): Promise<APIResponse<boolean>> {
    try {
      // Mock response for prototype
      const isValid = mockNamasteData.diagnoses.some(d => d.code === code);
      
      return {
        success: true,
        data: isValid,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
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
        version: '1.0.0',
        lastSync: new Date().toISOString()
      };
      
      return {
        success: true,
        data: mockResponse,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('NAMASTE API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }
}

// Mock data for development/demo purposes
export const mockNamasteData = {
  diagnoses: [
    {
      id: '1',
      code: 'NAMASTE-AY-001',
      name: 'Vata Imbalance (Vata Vikriti)',
      description: 'Imbalance of Vata dosha causing various symptoms',
      category: 'Ayurveda' as const,
      severity: 'moderate' as const,
      type: 'primary' as const,
      system: 'namaste' as const,
      confidence: 'high' as const,
      traditionalMedicineSystem: 'Ayurveda',
      symptoms: ['Anxiety', 'Dry skin', 'Constipation', 'Insomnia'],
      treatments: [
        {
          id: '1',
          name: 'Abhyanga (Oil Massage)',
          description: 'Daily oil massage with warm sesame oil',
          category: 'therapy' as const,
          duration: '30 minutes daily',
          instructions: ['Use warm sesame oil', 'Massage in circular motions', 'Focus on joints and spine'],
          contraindications: ['Fever', 'Skin infections'],
        },
      ],
      createdAt: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      code: 'NAMASTE-YO-002',
      name: 'Stress and Anxiety (Chitta Vikshepa)',
      description: 'Mental disturbance affecting concentration and peace',
      category: 'Yoga' as const,
      severity: 'mild' as const,
      type: 'primary' as const,
      system: 'namaste' as const,
      confidence: 'high' as const,
      traditionalMedicineSystem: 'Yoga',
      symptoms: ['Restlessness', 'Poor concentration', 'Irritability'],
      treatments: [
        {
          id: '2',
          name: 'Pranayama (Breathing Exercises)',
          description: 'Controlled breathing techniques for stress relief',
          category: 'therapy' as const,
          duration: '15 minutes daily',
          instructions: ['Sit in comfortable position', 'Breathe slowly and deeply', 'Focus on breath'],
          contraindications: ['High blood pressure', 'Heart conditions'],
        },
      ],
      createdAt: '2024-01-01T00:00:00Z',
    },
  ],
};

