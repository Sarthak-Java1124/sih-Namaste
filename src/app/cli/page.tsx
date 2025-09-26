'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  Upload,
  Database,
  Heart,
  Terminal,
  LucideIcon
} from 'lucide-react';

// Type definitions
interface FHIRParameter {
  name: string;
  valueBoolean?: boolean;
  valueString?: string;
  valueInteger?: number;
  valueDecimal?: number;
  part?: FHIRParameter[];
}

interface FHIRParameterResponse {
  parameter: FHIRParameter[];
}

export default function CLIPage() {
  const [activeTab, setActiveTab] = useState<'search' | 'translate' | 'upload' | 'status'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ display: string; code: string; system: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [translateSource, setTranslateSource] = useState('');
  const [translateTarget, setTranslateTarget] = useState('');
  const [translateResults, setTranslateResults] = useState<FHIRParameterResponse | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [bundleData, setBundleData] = useState('');
  const [uploadResult, setUploadResult] = useState<FHIRParameterResponse | { error: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<{ status: string; lastSync?: string; conceptCount?: number; error?: string } | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(`/api/fhir/CodeSystem/namaste/$lookup?query=${encodeURIComponent(searchQuery)}&limit=10`);
      const data = await response.json();
      
      if (data.expansion && data.expansion.contains) {
        setSearchResults(data.expansion.contains);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleTranslate = async () => {
    if (!translateSource || !translateTarget) return;

    setIsTranslating(true);
    try {
      const response = await fetch('/api/fhir/ConceptMap/namaste-to-icd11/$translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sourceCode: translateSource,
          sourceSystem: 'namaste',
          targetSystem: translateTarget
        })
      });
      
      const data = await response.json();
      setTranslateResults(data);
    } catch (error) {
      console.error('Translation error:', error);
      setTranslateResults(null);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleUpload = async () => {
    if (!bundleData.trim()) return;

    setIsUploading(true);
    try {
      const bundle = JSON.parse(bundleData);
      const response = await fetch('/api/fhir/Bundle/$upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer demo-token' // In production, this would be a real ABHA token
        },
        body: JSON.stringify({
          bundle,
          patientId: 'patient-123',
          consentId: 'consent-456',
          version: '1.0.0'
        })
      });
      
      const data = await response.json();
      setUploadResult(data);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadResult({ error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCheckStatus = async () => {
    try {
      const response = await fetch('/api/fhir/CodeSystem/namaste');
      const data = await response.json();
      setServiceStatus({
        status: 'healthy',
        lastSync: new Date().toISOString(),
        conceptCount: data.concept?.length || 0
      });
    } catch (error) {
      setServiceStatus({
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  const tabs: Array<{ id: 'search' | 'translate' | 'upload' | 'status'; label: string; icon: LucideIcon }> = [
    { id: 'search', label: 'Search NAMASTE', icon: Search },
    { id: 'translate', label: 'Translate Codes', icon: ArrowRight },
    { id: 'upload', label: 'Upload Bundle', icon: Upload },
    { id: 'status', label: 'Service Status', icon: Database }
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
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Terminal className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Terminology CLI</h1>
                <p className="text-sm text-gray-300">NAMASTE & ICD-11 TM2 Integration</p>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Tab Navigation */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'search' | 'translate' | 'upload' | 'status')}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-400'
                      : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {/* Search Tab */}
          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4">Search NAMASTE Terms</h2>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Enter search query (e.g., 'vata', 'pitta', 'kapha')"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSearch}
                    disabled={isSearching}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{isSearching ? 'Searching...' : 'Search'}</span>
                  </motion.button>
                </div>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-800 rounded-xl shadow-lg border border-gray-700"
                >
                  <div className="p-6 border-b border-gray-600">
                    <h3 className="text-lg font-semibold text-white">Search Results</h3>
                    <p className="text-sm text-gray-300">{searchResults.length} results found</p>
                  </div>
                  <div className="divide-y divide-gray-600">
                    {searchResults.map((result, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-lg font-semibold text-white">{result.display}</h4>
                            <p className="text-sm text-gray-300">Code: {result.code}</p>
                            <p className="text-sm text-gray-400">System: {result.system}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Heart className="w-5 h-5 text-green-600" />
                            <span className="text-sm text-green-600">NAMASTE</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Translate Tab */}
          {activeTab === 'translate' && (
            <motion.div
              key="translate"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4">Translate NAMASTE to ICD-11</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Source Code</label>
                    <input
                      type="text"
                      placeholder="e.g., NAMASTE-AY-001"
                      value={translateSource}
                      onChange={(e) => setTranslateSource(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Target System</label>
                    <select
                      value={translateTarget}
                      onChange={(e) => setTranslateTarget(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 text-white"
                    >
                      <option value="">Select target system</option>
                      <option value="icd11-tm2">ICD-11 TM2</option>
                      <option value="icd11-biomedicine">ICD-11 Biomedicine</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleTranslate}
                    disabled={isTranslating || !translateSource || !translateTarget}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>{isTranslating ? 'Translating...' : 'Translate'}</span>
                  </motion.button>
                </div>
              </div>

              {/* Translation Results */}
              {translateResults && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-800 rounded-xl shadow-lg border border-gray-700"
                >
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Translation Results</h3>
                  </div>
                  <div className="p-6">
                    {translateResults.parameter ? (
                      <div className="space-y-4">
                        {/* Success Status */}
                        <div className="flex items-center space-x-2">
                          {translateResults.parameter.find((p: FHIRParameter) => p.name === 'result')?.valueBoolean ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-600" />
                          )}
                          <span className={`font-medium ${
                            translateResults.parameter.find((p: FHIRParameter) => p.name === 'result')?.valueBoolean 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {translateResults.parameter.find((p: FHIRParameter) => p.name === 'result')?.valueBoolean 
                              ? 'Translation Successful' 
                              : 'Translation Failed'}
                          </span>
                        </div>

                        {/* Message */}
                        {translateResults.parameter.find((p: FHIRParameter) => p.name === 'message')?.valueString && (
                          <p className="text-gray-600">
                            {translateResults.parameter.find((p: FHIRParameter) => p.name === 'message')?.valueString}
                          </p>
                        )}

                        {/* Source Information */}
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold text-blue-900 mb-2">Source Code</h4>
                          <p className="text-blue-800">
                            <span className="font-medium">Code:</span> {translateResults.parameter.find((p: FHIRParameter) => p.name === 'sourceCode')?.valueString}
                          </p>
                          <p className="text-blue-800">
                            <span className="font-medium">System:</span> {translateResults.parameter.find((p: FHIRParameter) => p.name === 'sourceSystem')?.valueString}
                          </p>
                        </div>

                        {/* Target Mappings */}
                        {translateResults.parameter.filter((p: FHIRParameter) => p.name === 'target').length > 0 && (
                          <div className="space-y-3">
                            <h4 className="font-semibold text-gray-900">Target Mappings</h4>
                            {translateResults.parameter
                              .filter((p: FHIRParameter) => p.name === 'target')
                              .map((target: FHIRParameter, index: number) => (
                                <div key={index} className="bg-green-50 rounded-lg p-4 border border-green-200">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm font-medium text-green-800">Code</p>
                                      <p className="text-green-900 font-mono">
                                        {target.part?.find((part: FHIRParameter) => part.name === 'code')?.valueString}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-green-800">Display</p>
                                      <p className="text-green-900">
                                        {target.part?.find((part: FHIRParameter) => part.name === 'display')?.valueString}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-green-800">Equivalence</p>
                                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                        target.part?.find((part: FHIRParameter) => part.name === 'equivalence')?.valueString === 'equivalent'
                                          ? 'bg-green-100 text-green-800'
                                          : target.part?.find((part: FHIRParameter) => part.name === 'equivalence')?.valueString === 'relatedto'
                                          ? 'bg-yellow-100 text-yellow-800'
                                          : 'bg-gray-100 text-gray-800'
                                      }`}>
                                        {target.part?.find((part: FHIRParameter) => part.name === 'equivalence')?.valueString}
                                      </span>
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-green-800">Confidence</p>
                                      <div className="flex items-center space-x-2">
                                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                                          <div 
                                            className="bg-green-600 h-2 rounded-full" 
                                            style={{ 
                                              width: `${(target.part?.find((part: FHIRParameter) => part.name === 'confidence')?.valueDecimal || 0) * 100}%` 
                                            }}
                                          ></div>
                                        </div>
                                        <span className="text-sm text-green-800">
                                          {Math.round((target.part?.find((part: FHIRParameter) => part.name === 'confidence')?.valueDecimal || 0) * 100)}%
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}

                        {/* No Results Message */}
                        {translateResults.parameter.filter((p: FHIRParameter) => p.name === 'target').length === 0 && (
                          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                            <div className="flex items-center space-x-2">
                              <AlertCircle className="w-5 h-5 text-yellow-600" />
                              <p className="text-yellow-800">No mappings found for the specified code.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <p className="text-red-800">Invalid response format</p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Upload Tab */}
          {activeTab === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload FHIR Bundle</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">FHIR Bundle JSON</label>
                    <textarea
                      placeholder="Paste your FHIR Bundle JSON here..."
                      value={bundleData}
                      onChange={(e) => setBundleData(e.target.value)}
                      rows={10}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm text-black"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleUpload}
                    disabled={isUploading || !bundleData.trim()}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isUploading ? 'Uploading...' : 'Upload Bundle'}</span>
                  </motion.button>
                </div>
              </div>

              {/* Upload Results */}
              {uploadResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-800 rounded-xl shadow-lg border border-gray-700"
                >
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Upload Results</h3>
                  </div>
                  <div className="p-6">
                    {uploadResult && 'parameter' in uploadResult ? (
                      <div className="space-y-4">
                        {/* Success Status */}
                        <div className="flex items-center space-x-2">
                          {uploadResult.parameter.find((p: FHIRParameter) => p.name === 'success')?.valueBoolean ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-red-600" />
                          )}
                          <span className={`font-medium ${
                            uploadResult.parameter.find((p: FHIRParameter) => p.name === 'success')?.valueBoolean 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {uploadResult.parameter.find((p: FHIRParameter) => p.name === 'success')?.valueBoolean 
                              ? 'Bundle Upload Successful' 
                              : 'Bundle Upload Failed'}
                          </span>
                        </div>

                        {/* Bundle Information */}
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold text-blue-900 mb-2">Bundle Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-blue-800">Bundle ID</p>
                              <p className="text-blue-900 font-mono">
                                {uploadResult.parameter.find((p: FHIRParameter) => p.name === 'bundleId')?.valueString}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-blue-800">Processed Resources</p>
                              <p className="text-blue-900">
                                {uploadResult.parameter.find((p: FHIRParameter) => p.name === 'processedResources')?.valueInteger}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-blue-800">Audit ID</p>
                              <p className="text-blue-900 font-mono">
                                {uploadResult.parameter.find((p: FHIRParameter) => p.name === 'auditId')?.valueString}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Errors */}
                        {uploadResult.parameter.filter((p: FHIRParameter) => p.name === 'error').length > 0 && (
                          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                            <h4 className="font-semibold text-red-900 mb-2">Errors</h4>
                            <ul className="space-y-1">
                              {uploadResult.parameter
                                .filter((p: FHIRParameter) => p.name === 'error')
                                .map((error: FHIRParameter, index: number) => (
                                  <li key={index} className="text-red-800 text-sm">
                                    • {error.valueString}
                                  </li>
                                ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : uploadResult.error ? (
                      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <p className="text-red-800">Error: {uploadResult.error}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <pre className="text-black text-sm overflow-x-auto">
                          {JSON.stringify(uploadResult, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Status Tab */}
          {activeTab === 'status' && (
            <motion.div
              key="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Service Status</h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCheckStatus}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <Database className="w-4 h-4" />
                    <span>Check Status</span>
                  </motion.button>
                </div>
                
                {serviceStatus && (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      {serviceStatus.status === 'healthy' ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className={`font-medium ${
                        serviceStatus.status === 'healthy' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {serviceStatus.status === 'healthy' ? 'Service Healthy' : 'Service Unhealthy'}
                      </span>
                    </div>
                    
                    {serviceStatus.conceptCount && (
                      <div className="text-sm text-gray-600">
                        NAMASTE Concepts: {serviceStatus.conceptCount}
                      </div>
                    )}
                    
                    {serviceStatus.lastSync && (
                      <div className="text-sm text-gray-600">
                        Last Sync: {new Date(serviceStatus.lastSync).toLocaleString()}
                      </div>
                    )}
                    
                    {serviceStatus.error && (
                      <div className="text-sm text-red-600">
                        Error: {serviceStatus.error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
