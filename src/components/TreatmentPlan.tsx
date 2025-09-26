'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Pill, 
  Activity, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  Download,
  Printer,
  Heart,
  Database,
  Shield
} from 'lucide-react';
import { Treatment, Prescription, EMRRecord } from '../lib/types/medical';
import { EMRIntegrationService } from '../lib/services/emr-integration';
import { usePatient } from '../contexts/PatientContext';

interface TreatmentPlanProps {
  treatments: Treatment[];
  prescriptions: Prescription[];
  patientId: string;
  onEMRRecordCreate: (record: EMRRecord) => void;
}

export default function TreatmentPlan({ treatments, prescriptions, patientId, onEMRRecordCreate }: TreatmentPlanProps) {
  const { selectedPatient } = usePatient();
  const [isCreatingEMRRecord, setIsCreatingEMRRecord] = useState(false);
  const [emrRecordCreated, setEmrRecordCreated] = useState(false);

  const handleCreateEMRRecord = async () => {
    setIsCreatingEMRRecord(true);
    const emrService = EMRIntegrationService.getInstance();
    
    try {
      const result = await emrService.createEMRRecord(patientId, {
        chiefComplaint: 'Traditional medicine consultation',
        historyOfPresentIllness: 'Patient presented with symptoms requiring traditional medicine treatment',
        diagnoses: [], // Would be populated from selected diagnoses
        treatments,
        prescriptions,
        notes: 'Integrated treatment plan generated using NAMASTE and ICD-11 TM2 systems',
      });

      if (result.success && result.data) {
        setEmrRecordCreated(true);
        onEMRRecordCreate(result.data);
      }
    } catch (error) {
      console.error('Error creating EMR record:', error);
    } finally {
      setIsCreatingEMRRecord(false);
    }
  };

  const getSystemIcon = (system: string) => {
    switch (system) {
      case 'namaste':
        return <Heart className="w-4 h-4 text-green-600" />;
      case 'icd11-tm2':
        return <Database className="w-4 h-4 text-purple-600" />;
      default:
        return <Shield className="w-4 h-4 text-blue-600" />;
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'traditional':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'allopathic':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'integrated':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (treatments.length === 0 && prescriptions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700 text-center"
      >
        <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Treatment Plan Generated</h3>
        <p className="text-gray-300">Select diagnoses to generate a comprehensive treatment plan.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Treatment Plan Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white">Treatment Plan</h3>
          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 flex items-center space-x-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-900/30 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-200">Treatments</span>
            </div>
            <p className="text-2xl font-bold text-blue-200">{treatments.length}</p>
          </div>
          <div className="bg-green-900/30 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Pill className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-200">Prescriptions</span>
            </div>
            <p className="text-2xl font-bold text-green-200">{prescriptions.length}</p>
          </div>
          <div className="bg-purple-900/30 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <span className="font-semibold text-purple-200">Duration</span>
            </div>
            <p className="text-2xl font-bold text-purple-200">
              {Math.max(...treatments.map(t => parseInt(t.duration) || 0), 0)} days
            </p>
          </div>
        </div>
      </motion.div>

      {/* Treatments */}
      {treatments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg border border-gray-200"
        >
          <div className="p-6 border-b border-gray-600">
            <h4 className="text-lg font-semibold text-white">Treatments</h4>
          </div>
          <div className="divide-y divide-gray-600">
            {treatments.map((treatment, index) => (
              <motion.div
                key={treatment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-gray-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h5 className="text-lg font-semibold text-white">{treatment.name}</h5>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTypeColor(treatment.type)}`}>
                        {treatment.type}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSystemColor(treatment.system)}`}>
                        {treatment.system.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-300 mb-3">{treatment.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Duration: {treatment.duration}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {getSystemIcon(treatment.system)}
                        <span>{treatment.system}</span>
                      </div>
                    </div>
                    {treatment.instructions.length > 0 && (
                      <div className="mt-3">
                        <h6 className="text-sm font-semibold text-gray-300 mb-2">Instructions:</h6>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                          {treatment.instructions.map((instruction, idx) => (
                            <li key={idx}>{instruction}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Prescriptions */}
      {prescriptions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg border border-gray-200"
        >
          <div className="p-6 border-b border-gray-600">
            <h4 className="text-lg font-semibold text-white">Prescriptions</h4>
          </div>
          <div className="divide-y divide-gray-600">
            {prescriptions.map((prescription, index) => (
              <motion.div
                key={prescription.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Pill className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h5 className="text-lg font-semibold text-white">{prescription.medicationName}</h5>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${
                        prescription.system === 'traditional' 
                          ? 'bg-orange-100 text-orange-800 border-orange-200'
                          : 'bg-blue-100 text-blue-800 border-blue-200'
                      }`}>
                        {prescription.system}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Dosage:</span>
                        <span className="ml-2 font-medium">{prescription.dosage}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Frequency:</span>
                        <span className="ml-2 font-medium">{prescription.frequency}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Duration:</span>
                        <span className="ml-2 font-medium">{prescription.duration}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Quantity:</span>
                        <span className="ml-2 font-medium">{prescription.quantity}</span>
                      </div>
                    </div>
                    {prescription.instructions.length > 0 && (
                      <div className="mt-3">
                        <h6 className="text-sm font-semibold text-gray-300 mb-2">Instructions:</h6>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                          {prescription.instructions.map((instruction, idx) => (
                            <li key={idx}>{instruction}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* EMR Record Creation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
      >
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold text-white">Create EMR Record</h4>
          {emrRecordCreated && (
            <div className="flex items-center space-x-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Record Created</span>
            </div>
          )}
        </div>
        
        <p className="text-gray-300 mb-4">
          Save this treatment plan as an EMR record for the patient&apos;s medical history.
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCreateEMRRecord}
          disabled={isCreatingEMRRecord || emrRecordCreated}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          <FileText className="w-5 h-5" />
          <span>
            {isCreatingEMRRecord ? 'Creating Record...' : 
             emrRecordCreated ? 'Record Created' : 'Create EMR Record'}
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

