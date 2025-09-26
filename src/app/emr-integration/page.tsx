'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Stethoscope, 
  Users, 
  FileText, 
  Activity,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { PatientProvider, usePatient } from '../../contexts/PatientContext';
import PatientSearch from '../../components/PatientSearch';
import DiagnosisDisplay from '../../components/DiagnosisDisplay';
import TreatmentPlan from '../../components/TreatmentPlan';
import { Patient, Diagnosis, Treatment, Prescription, EMRRecord } from '../../lib/types/medical';

function EMRIntegrationContent() {
  const { selectedPatient, clearPatient } = usePatient();
  const [currentStep, setCurrentStep] = useState<'search' | 'diagnosis' | 'treatment'>('search');
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [emrRecord, setEmrRecord] = useState<EMRRecord | null>(null);

  const handlePatientSelect = (patient: Patient) => {
    setCurrentStep('diagnosis');
  };

  const handleDiagnosisSelect = (newDiagnoses: Diagnosis[]) => {
    setDiagnoses(newDiagnoses);
    setCurrentStep('treatment');
  };

  const handleTreatmentGenerate = (newTreatments: Treatment[], newPrescriptions: Prescription[]) => {
    setTreatments(newTreatments);
    setPrescriptions(newPrescriptions);
  };

  const handleEMRRecordCreate = (record: EMRRecord) => {
    setEmrRecord(record);
  };

  const resetFlow = () => {
    setCurrentStep('search');
    setDiagnoses([]);
    setTreatments([]);
    setPrescriptions([]);
    setEmrRecord(null);
    clearPatient();
  };

  const steps = [
    { id: 'search', title: 'Patient Search', icon: Users },
    { id: 'diagnosis', title: 'Diagnosis', icon: Stethoscope },
    { id: 'treatment', title: 'Treatment Plan', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gray-800 shadow-lg border-b border-gray-700"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-300" />
                </motion.button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">EMR Integration</h1>
                <p className="text-sm text-gray-300">NAMASTE & ICD-11 TM2 Integration</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetFlow}
                className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Start Over
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Selected Patient Info */}
      {selectedPatient && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-900/30 border-b border-blue-700"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-200">{selectedPatient.name}</h3>
                  <div className="flex items-center space-x-4 text-sm text-blue-300">
                    <span>MRN: {selectedPatient.medicalRecordNumber}</span>
                    <span>•</span>
                    <span>{selectedPatient.gender}</span>
                    <span>•</span>
                    <span>{new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{selectedPatient.phoneNumber}</span>
                  </div>
                </div>
              </div>
              <div className="text-sm text-blue-300 font-medium">
                Step {['search', 'diagnosis', 'treatment'].indexOf(currentStep) + 1} of 3
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Progress Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 border-b border-gray-700"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = steps.findIndex(s => s.id === currentStep) > index;
              const StepIcon = step.icon;

              return (
                <div key={step.id} className="flex items-center">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center space-x-3 px-4 py-2 rounded-lg ${
                      isActive 
                        ? 'bg-blue-900/50 text-blue-200' 
                        : isCompleted 
                          ? 'bg-green-900/50 text-green-200'
                          : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive 
                        ? 'bg-blue-600 text-white' 
                        : isCompleted 
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-600 text-gray-400'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <StepIcon className="w-5 h-5" />
                      )}
                    </div>
                    <span className="font-medium">{step.title}</span>
                  </motion.div>
                  {index < steps.length - 1 && (
                    <div className="w-8 h-0.5 bg-gray-600 mx-2" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {currentStep === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PatientSearch
                onPatientSelect={handlePatientSelect}
                onDiagnosisSelect={handleDiagnosisSelect}
              />
            </motion.div>
          )}

          {currentStep === 'diagnosis' && selectedPatient && (
            <motion.div
              key="diagnosis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Diagnosis Generation</h2>
                <p className="text-gray-300">
                  Generate diagnoses using NAMASTE and ICD-11 TM2 systems for {selectedPatient.name}
                </p>
              </div>
              <PatientSearch
                onPatientSelect={handlePatientSelect}
                onDiagnosisSelect={handleDiagnosisSelect}
              />
            </motion.div>
          )}

          {currentStep === 'treatment' && diagnoses.length > 0 && (
            <motion.div
              key="treatment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Treatment Plan</h2>
                <p className="text-gray-300">
                  Generate integrated treatment plan for {selectedPatient?.name}
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <DiagnosisDisplay
                  diagnoses={diagnoses}
                  onTreatmentGenerate={handleTreatmentGenerate}
                />
                <TreatmentPlan
                  treatments={treatments}
                  prescriptions={prescriptions}
                  patientId={selectedPatient?.id || ''}
                  onEMRRecordCreate={handleEMRRecordCreate}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Message */}
        <AnimatePresence>
          {emrRecord && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 bg-green-900/30 border border-green-700 rounded-xl p-6"
            >
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <h3 className="text-lg font-semibold text-green-200">EMR Record Created Successfully</h3>
                  <p className="text-green-300">
                    Patient record has been saved with ID: {emrRecord.id}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function EMRIntegrationPage() {
  return (
    <PatientProvider>
      <EMRIntegrationContent />
    </PatientProvider>
  );
}

