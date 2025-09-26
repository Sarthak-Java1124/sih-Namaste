'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, Calendar, Phone, Mail, MapPin, Heart } from 'lucide-react';
import { Patient, Diagnosis } from '../lib/types/medical';
import { EMRIntegrationService } from '../lib/services/emr-integration';
import { usePatient } from '../contexts/PatientContext';

interface PatientSearchProps {
  onPatientSelect: (patient: Patient) => void;
  onDiagnosisSelect: (diagnoses: Diagnosis[]) => void;
}

export default function PatientSearch({ onPatientSelect, onDiagnosisSelect }: PatientSearchProps) {
  const { selectedPatient, setSelectedPatient } = usePatient();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [isGeneratingDiagnosis, setIsGeneratingDiagnosis] = useState(false);

  // Mock patient data for demo
  const mockPatients: Patient[] = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      phoneNumber: '+91 98765 43210',
      email: 'rajesh.kumar@email.com',
      address: {
        street: '123 MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
      },
      emergencyContact: {
        name: 'Priya Kumar',
        relationship: 'Wife',
        phoneNumber: '+91 98765 43211',
        email: 'priya.kumar@email.com',
      },
      medicalRecordNumber: 'MRN-001-2024',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Sita Devi',
      dateOfBirth: '1978-07-22',
      gender: 'female',
      phoneNumber: '+91 98765 43212',
      email: 'sita.devi@email.com',
      address: {
        street: '456 Park Street',
        city: 'Delhi',
        state: 'Delhi',
        postalCode: '110001',
        country: 'India',
      },
      emergencyContact: {
        name: 'Ram Singh',
        relationship: 'Son',
        phoneNumber: '+91 98765 43213',
      },
      medicalRecordNumber: 'MRN-002-2024',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ];

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      console.log('Search query is empty');
      return;
    }

    console.log('Searching for:', searchQuery);
    setIsSearching(true);
    
    // Simulate API call
    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();
      console.log('Search query processed:', query);
      
      const filtered = mockPatients.filter(patient => {
        const nameMatch = patient.name.toLowerCase().includes(query);
        const mrnMatch = patient.medicalRecordNumber.toLowerCase().includes(query);
        const phoneMatch = patient.phoneNumber?.includes(query) || false;
        const emailMatch = patient.email?.toLowerCase().includes(query);
        
        console.log(`Patient ${patient.name}:`, { nameMatch, mrnMatch, phoneMatch, emailMatch });
        
        return nameMatch || mrnMatch || phoneMatch || emailMatch;
      });
      
      console.log('Search results:', filtered);
      setSearchResults(filtered);
      setIsSearching(false);
    }, 500); // Reduced timeout for better UX
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    onPatientSelect(patient);
  };

  const handleGenerateDiagnosis = async () => {
    if (!selectedPatient || !symptoms.trim()) return;

    setIsGeneratingDiagnosis(true);
    const emrService = EMRIntegrationService.getInstance();
    
    try {
      console.log('Generating diagnosis for patient:', selectedPatient.id);
      console.log('Symptoms:', symptoms.split(',').map(s => s.trim()));
      
      const result = await emrService.createIntegratedDiagnosis(
        selectedPatient.id,
        symptoms.split(',').map(s => s.trim()),
        'Ayurveda' // Default to Ayurveda for demo
      );

      console.log('Diagnosis result:', result);

      if (result.success && result.data) {
        onDiagnosisSelect(result.data);
      } else {
        console.error('Diagnosis generation failed:', result.error);
        // Still call onDiagnosisSelect with empty array to show the diagnosis component
        onDiagnosisSelect([]);
      }
    } catch (error) {
      console.error('Error generating diagnosis:', error);
      // Still call onDiagnosisSelect with empty array to show the diagnosis component
      onDiagnosisSelect([]);
    } finally {
      setIsGeneratingDiagnosis(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Section - Only show when no patient is selected */}
      {!selectedPatient && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Patient Search</h3>
            <div className="flex space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, MRN, or phone number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSearch}
                disabled={isSearching || !searchQuery.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSearching ? 'Searching...' : 'Search'}
              </motion.button>
            </div>
            
            {/* Search Tips */}
            <div className="mt-3 text-sm text-gray-300">
              <p>💡 <strong>Search tips:</strong> Try &quot;Rajesh&quot;, &quot;MRN-001&quot;, &quot;98765&quot;, or &quot;sita&quot;</p>
            </div>
          </motion.div>

          {/* Search Results */}
          <AnimatePresence>
            {(searchResults.length > 0 || (searchQuery.trim() && !isSearching)) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-800 rounded-xl shadow-lg border border-gray-700"
              >
                <div className="p-6 border-b border-gray-600">
                  <h4 className="text-lg font-semibold text-white">
                    Search Results {searchResults.length > 0 && `(${searchResults.length})`}
                  </h4>
                </div>
                
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-gray-600">
                    {searchResults.map((patient) => (
                      <motion.div
                        key={patient.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ backgroundColor: '#374151' }}
                        className="p-6 cursor-pointer"
                        onClick={() => handlePatientSelect(patient)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h5 className="text-lg font-semibold text-white">{patient.name}</h5>
                              <p className="text-sm text-gray-300">MRN: {patient.medicalRecordNumber}</p>
                              <div className="flex items-center space-x-4 mt-1">
                                <span className="text-sm text-gray-400 flex items-center">
                                  <Calendar className="w-4 h-4 mr-1" />
                                  {new Date(patient.dateOfBirth).toLocaleDateString()}
                                </span>
                                <span className="text-sm text-gray-400 flex items-center">
                                  <Phone className="w-4 h-4 mr-1" />
                                  {patient.phoneNumber}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm text-gray-400 capitalize">{patient.gender}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <div className="text-gray-300 mb-2">
                      <User className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p className="text-lg font-medium text-white">No patients found</p>
                      <p className="text-sm text-gray-300">Try searching with different keywords</p>
                    </div>
                    <div className="text-xs text-gray-400 mt-4">
                      <p>Try searching by:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Name: &quot;Rajesh&quot;, &quot;Sita&quot;</li>
                        <li>MRN: &quot;MRN-001&quot;, &quot;MRN-002&quot;</li>
                        <li>Phone: &quot;98765&quot;</li>
                        <li>Email: &quot;rajesh&quot;, &quot;sita&quot;</li>
                      </ul>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Selected Patient & Diagnosis Generation */}
      <AnimatePresence>
        {selectedPatient && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Selected Patient</h3>
            <div className="bg-gray-700 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white">{selectedPatient.name}</h4>
                  <p className="text-sm text-gray-300">MRN: {selectedPatient.medicalRecordNumber}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                    <div className="flex items-center text-sm text-gray-300">
                      <Calendar className="w-4 h-4 mr-2" />
                      DOB: {new Date(selectedPatient.dateOfBirth).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <Phone className="w-4 h-4 mr-2" />
                      {selectedPatient.phoneNumber}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <Mail className="w-4 h-4 mr-2" />
                      {selectedPatient.email}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <MapPin className="w-4 h-4 mr-2" />
                      {selectedPatient.address.city}, {selectedPatient.address.state}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnosis Generation */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Generate Diagnosis</h4>
              <div className="flex space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Symptoms (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., fatigue, headache, fever, nausea"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white"
                  />
                </div>
                <div className="flex items-end">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleGenerateDiagnosis}
                    disabled={isGeneratingDiagnosis || !symptoms.trim()}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Heart className="w-4 h-4" />
                    <span>{isGeneratingDiagnosis ? 'Generating...' : 'Generate'}</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
