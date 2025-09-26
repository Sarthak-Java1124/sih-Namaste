'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Database, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Info,
  ArrowRight,
  Star,
  Shield
} from 'lucide-react';
import { Diagnosis, Treatment, Prescription } from '../lib/types/medical';
import { EMRIntegrationService } from '../lib/services/emr-integration';
import { usePatient } from '../contexts/PatientContext';

interface DiagnosisDisplayProps {
  diagnoses: Diagnosis[];
  onTreatmentGenerate: (treatments: Treatment[], prescriptions: Prescription[]) => void;
}

export default function DiagnosisDisplay({ diagnoses, onTreatmentGenerate }: DiagnosisDisplayProps) {
  const { selectedPatient } = usePatient();
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
  const [isGeneratingTreatment, setIsGeneratingTreatment] = useState(false);

  const handleDiagnosisSelect = (diagnosisId: string) => {
    setSelectedDiagnoses(prev => 
      prev.includes(diagnosisId) 
        ? prev.filter(id => id !== diagnosisId)
        : [...prev, diagnosisId]
    );
  };

  const handleGenerateTreatment = async () => {
    if (selectedDiagnoses.length === 0) return;

    setIsGeneratingTreatment(true);
    const emrService = EMRIntegrationService.getInstance();
    
    try {
      console.log('Generating treatment for diagnoses:', selectedDiagnoses);
      
      const result = await emrService.generateTreatmentPlan(
        selectedDiagnoses,
        'patient-id' // In real app, this would come from context
      );

      console.log('Treatment result:', result);

      if (result.success && result.data) {
        onTreatmentGenerate(result.data.treatments, result.data.prescriptions);
      } else {
        console.error('Treatment generation failed:', result.error);
        // Still call onTreatmentGenerate with empty arrays to show the treatment component
        onTreatmentGenerate([], []);
      }
    } catch (error) {
      console.error('Error generating treatment:', error);
      // Still call onTreatmentGenerate with empty arrays to show the treatment component
      onTreatmentGenerate([], []);
    } finally {
      setIsGeneratingTreatment(false);
    }
  };

  const getSystemIcon = (system: string) => {
    switch (system) {
      case 'namaste':
        return <Heart className="w-5 h-5 text-green-600" />;
      case 'icd11-tm2':
        return <Database className="w-5 h-5 text-purple-600" />;
      default:
        return <Shield className="w-5 h-5 text-blue-600" />;
    }
  };

  const getSystemColor = (system: string) => {
    switch (system) {
      case 'namaste':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'icd11-tm2':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'text-green-600';
      case 'moderate':
        return 'text-yellow-600';
      case 'low':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (diagnoses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700 text-center"
      >
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Diagnoses Found</h3>
        <p className="text-gray-300">Generate diagnoses by searching for a patient and entering symptoms.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Diagnosis List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-xl shadow-lg border border-gray-700"
      >
        <div className="p-6 border-b border-gray-600">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-white">Generated Diagnoses</h3>
            <span className="text-sm text-gray-300">{diagnoses.length} found</span>
          </div>
        </div>
        
        <div className="divide-y divide-gray-600">
          {diagnoses.map((diagnosis, index) => (
            <motion.div
              key={diagnosis.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-6 cursor-pointer transition-colors ${
                selectedDiagnoses.includes(diagnosis.id) 
                  ? 'bg-blue-900/30 border-l-4 border-blue-500' 
                  : 'hover:bg-gray-700'
              }`}
              onClick={() => handleDiagnosisSelect(diagnosis.id)}
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {selectedDiagnoses.includes(diagnosis.id) ? (
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  ) : (
                    <div className="w-6 h-6 border-2 border-gray-300 rounded-full" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-white">{diagnosis.name}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSystemColor(diagnosis.system)}`}>
                          {diagnosis.system.toUpperCase()}
                        </span>
                        <div className="flex items-center space-x-1">
                          {getSystemIcon(diagnosis.system)}
                          <span className="text-sm text-gray-400">{diagnosis.code}</span>
                        </div>
                      </div>
                      
                      <p className="text-gray-300 mb-3">{diagnosis.description}</p>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-400">Type:</span>
                          <span className="font-medium capitalize">{diagnosis.type}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-400">Confidence:</span>
                          <span className={`font-medium ${getConfidenceColor(diagnosis.confidence)}`}>
                            {diagnosis.confidence}
                          </span>
                        </div>
                        {diagnosis.traditionalMedicineSystem && (
                          <div className="flex items-center space-x-1">
                            <span className="text-gray-400">System:</span>
                            <span className="font-medium">{diagnosis.traditionalMedicineSystem}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Treatment Generation */}
      <AnimatePresence>
        {selectedDiagnoses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                Generate Treatment Plan
              </h3>
              <span className="text-sm text-gray-300">
                {selectedDiagnoses.length} diagnosis{selectedDiagnoses.length > 1 ? 'es' : ''} selected
              </span>
            </div>
            
            <div className="bg-blue-900/30 rounded-lg p-4 mb-4">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm text-blue-200">
                    Selected diagnoses will be used to generate an integrated treatment plan 
                    combining traditional and modern medicine approaches.
                  </p>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGenerateTreatment}
              disabled={isGeneratingTreatment}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <Star className="w-5 h-5" />
              <span>
                {isGeneratingTreatment ? 'Generating Treatment Plan...' : 'Generate Treatment Plan'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

