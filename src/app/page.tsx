'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  Stethoscope, 
  Activity, 
  Users, 
  FileText, 
  Search, 
  Plus,
  CheckCircle,
  AlertCircle,
  Clock,
  Database,
  Shield,
  Heart
} from 'lucide-react';
import { EMRIntegrationService } from '../lib/services/emr-integration';
import { IntegrationStatus } from '../lib/types/medical';

export default function Home() {
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const initializeApp = async () => {
      const emrService = EMRIntegrationService.getInstance();
      const status = await emrService.initializeIntegrations();
      if (status.success && status.data) {
        setIntegrationStatus(status.data);
      }
      setIsLoading(false);
    };

    initializeApp();
  }, []);

  const stats = [
    {
      title: 'Total Patients',
      value: '1,247',
      change: '+12%',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'NAMASTE Diagnoses',
      value: '3,456',
      change: '+8%',
      icon: Heart,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'ICD-11 TM2 Codes',
      value: '2,891',
      change: '+15%',
      icon: Database,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'EMR Records',
      value: '8,923',
      change: '+22%',
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  const features = [
    {
      title: 'NAMASTE Integration',
      description: 'Seamless integration with National AYUSH Mission for Traditional Medicine',
      icon: Heart,
      status: integrationStatus?.namaste.connected ? 'connected' : 'disconnected',
    },
    {
      title: 'ICD-11 TM2 Support',
      description: 'Full support for ICD-11 Traditional Medicine Module 2 classification',
      icon: Database,
      status: integrationStatus?.icd11tm2.connected ? 'connected' : 'disconnected',
    },
    {
      title: 'EHR Standards Compliance',
      description: 'Compliant with Electronic Health Record Standards for India',
      icon: Shield,
      status: integrationStatus?.emr.connected ? 'connected' : 'disconnected',
    },
    {
      title: 'Real-time Sync',
      description: 'Real-time synchronization across all integrated systems',
      icon: Activity,
      status: 'connected',
    },
  ];

  if (isLoading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"
          />
          <p className="text-lg text-gray-300">Initializing EMR Integration...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gray-800 mx-auto mt-4 rounded-2xl border border-gray-700"
        style={{ 
          width: '75%', 
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="p-2 bg-blue-600 rounded-lg"
              >
                <Stethoscope className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-white">EMR Integration Hub</h1>
                <p className="text-sm text-gray-300">NAMASTE & ICD-11 TM2 Integration</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                New Patient
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome to EMR Integration Hub
          </h2>
          <p className="text-lg text-gray-300">
            Seamlessly integrate NAMASTE and ICD-11 Traditional Medicine Module 2 with your EMR system
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300">{stat.title}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-green-600">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
            >
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gray-100 rounded-lg">
                  <feature.icon className="w-6 h-6 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                    <div className="flex items-center space-x-1">
                      {feature.status === 'connected' ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                      <span className={`text-sm font-medium ${
                        feature.status === 'connected' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {feature.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-300">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700"
        >
          <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/emr-integration">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-3 p-4 bg-blue-900/30 rounded-lg hover:bg-blue-800/50 transition-colors w-full"
              >
                <Search className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-300">EMR Integration</span>
              </motion.button>
            </Link>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-3 p-4 bg-green-900/30 rounded-lg hover:bg-green-800/50 transition-colors"
            >
              <FileText className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-300">View Records</span>
            </motion.button>
            <Link href="/cli">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-3 p-4 bg-purple-900/30 rounded-lg hover:bg-purple-800/50 transition-colors w-full"
              >
                <Activity className="w-5 h-5 text-purple-600" />
                <span className="font-medium text-purple-300">Terminology CLI</span>
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}