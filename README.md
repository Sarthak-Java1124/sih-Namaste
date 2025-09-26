# EMR Integration Hub - NAMASTE & ICD-11 TM2 Prototype

A comprehensive prototype for integrating NAMASTE (National AYUSH Mission for Traditional Medicine) and ICD-11 Traditional Medicine Module 2 (TM2) into existing EMR systems that comply with Electronic Health Record (EHR) Standards for India.

## 🏥 Overview

This prototype demonstrates a modern, standards-compliant solution for integrating traditional medicine systems with electronic medical records. It provides a seamless interface for healthcare providers to access both NAMASTE and ICD-11 TM2 classifications while maintaining compliance with Indian EHR standards.

## ✨ Features

### 🔗 System Integration
- **NAMASTE Integration**: Full integration with National AYUSH Mission for Traditional Medicine
- **ICD-11 TM2 Support**: Complete support for ICD-11 Traditional Medicine Module 2 classification
- **EHR Standards Compliance**: Compliant with Electronic Health Record Standards for India
- **Real-time Synchronization**: Live data sync across all integrated systems

### 🎯 Core Functionality
- **Patient Search & Management**: Advanced patient search with multiple criteria
- **Intelligent Diagnosis Generation**: AI-powered diagnosis suggestions from both systems
- **Integrated Treatment Planning**: Comprehensive treatment plans combining traditional and modern medicine
- **EMR Record Creation**: Automated EMR record generation with FHIR compliance
- **Cross-system Validation**: Validation and cross-referencing between different medical systems

### 🎨 Modern UI/UX
- **Responsive Design**: Mobile-first, responsive design for all devices
- **Smooth Animations**: Framer Motion powered animations for enhanced user experience
- **Intuitive Workflow**: Step-by-step guided process for medical record creation
- **Real-time Status**: Live integration status and system health monitoring

## 🚀 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React Hooks
- **API Integration**: Axios
- **Form Handling**: React Hook Form with Zod validation

## 📁 Project Structure

```
src/
├── app/
│   ├── api/emr/           # EMR API endpoints
│   ├── emr-integration/   # Main EMR integration page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard home page
├── components/
│   ├── DiagnosisDisplay.tsx    # Diagnosis selection and display
│   ├── PatientSearch.tsx       # Patient search functionality
│   └── TreatmentPlan.tsx       # Treatment plan generation
├── lib/
│   ├── services/
│   │   ├── emr-integration.ts  # Main EMR integration service
│   │   ├── namaste-api.ts      # NAMASTE API integration
│   │   └── icd11-tm2-api.ts    # ICD-11 TM2 API integration
│   └── types/
│       └── medical.ts          # TypeScript type definitions
```

## 🛠️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextJs-HackathonSIHPrototype/my-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your API keys:
   ```env
   NAMASTE_API_URL=https://api.namaste.gov.in/v1
   NAMASTE_API_KEY=your-namaste-api-key
   ICD11_TM2_API_URL=https://api.icd11.org/tm2/v1
   ICD11_TM2_API_KEY=your-icd11-tm2-api-key
   ```

4. **Run the development server**
```bash
npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 API Integration

### NAMASTE API
- **Base URL**: `https://api.namaste.gov.in/v1`
- **Authentication**: Bearer token
- **Endpoints**:
  - `GET /diagnoses` - Search diagnoses
  - `GET /diagnoses/{id}` - Get specific diagnosis
  - `GET /diagnoses/{id}/treatments` - Get treatments for diagnosis
  - `GET /categories` - Get available categories
  - `GET /validate/{code}` - Validate diagnosis code

### ICD-11 TM2 API
- **Base URL**: `https://api.icd11.org/tm2/v1`
- **Authentication**: Bearer token
- **Endpoints**:
  - `GET /codes` - Search TM2 codes
  - `GET /codes/{id}` - Get specific code
  - `GET /codes/{id}/symptoms` - Get symptoms for code
  - `GET /codes/{id}/treatments` - Get treatments for code
  - `GET /systems` - Get traditional medicine systems
  - `GET /cross-reference/{code}` - Cross-reference with allopathic codes

## 📋 Usage Guide

### 1. Patient Search
- Search for patients by name, MRN, or phone number
- View patient details and medical history
- Select patient for diagnosis generation

### 2. Diagnosis Generation
- Enter patient symptoms (comma-separated)
- System searches both NAMASTE and ICD-11 TM2 databases
- Review and select appropriate diagnoses
- View confidence levels and system recommendations

### 3. Treatment Planning
- Generate integrated treatment plans
- Combine traditional and modern medicine approaches
- Create prescriptions with detailed instructions
- Set follow-up requirements

### 4. EMR Record Creation
- Automatically create EMR records
- Export to FHIR format for interoperability
- Maintain audit trail and compliance

## 🏛️ EHR Standards Compliance

This prototype adheres to the following Indian EHR standards:

- **HL7 FHIR R4**: For data exchange and interoperability
- **ICD-11**: International classification of diseases
- **NAMASTE Guidelines**: National AYUSH Mission standards
- **Data Privacy**: Compliant with Indian data protection regulations
- **Security**: End-to-end encryption and secure API communication

## 🔒 Security Features

- **API Authentication**: Secure token-based authentication
- **Data Encryption**: All data encrypted in transit and at rest
- **Access Control**: Role-based access control for different user types
- **Audit Logging**: Comprehensive audit trail for all actions
- **Privacy Protection**: Patient data anonymization and privacy controls

## 🚀 Future Enhancements

- **AI-Powered Diagnosis**: Machine learning for improved diagnosis accuracy
- **Mobile App**: Native mobile application for healthcare providers
- **Offline Support**: Offline functionality for areas with poor connectivity
- **Multi-language Support**: Support for regional languages
- **Advanced Analytics**: Healthcare analytics and reporting dashboard
- **Integration APIs**: RESTful APIs for third-party EMR integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- Email: support@emr-integration.com
- Documentation: [docs.emr-integration.com](https://docs.emr-integration.com)
- Issues: [GitHub Issues](https://github.com/your-repo/issues)

## 🙏 Acknowledgments

- National AYUSH Mission for Traditional Medicine (NAMASTE)
- World Health Organization (WHO) for ICD-11 TM2
- Indian Ministry of Health and Family Welfare
- Healthcare providers and medical professionals who provided feedback

---

**Note**: This is a prototype for demonstration purposes. For production use, additional security measures, compliance certifications, and extensive testing would be required.