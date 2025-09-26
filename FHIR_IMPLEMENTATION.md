# FHIR R4 Implementation for NAMASTE & ICD-11 TM2 Integration

## Overview

This document describes the FHIR R4 compliant implementation for integrating NAMASTE (National AYUSH Morbidity & Standardized Terminologies Electronic) codes with ICD-11 Traditional Medicine Module 2 (TM2) and Biomedicine codes, meeting India's 2016 EHR Standards requirements.

## Architecture

### Terminology Micro-Service Components

1. **FHIR CodeSystem** - NAMASTE terminologies
2. **FHIR ConceptMap** - NAMASTE ↔ ICD-11 mappings
3. **FHIR ValueSet** - Auto-complete lookup
4. **Translation Operation** - Code translation service
5. **Bundle Upload** - Double coding support
6. **Audit & Consent** - Compliance tracking

## FHIR Resources

### 1. NAMASTE CodeSystem

**Endpoint**: `GET /api/fhir/CodeSystem/namaste`

**Purpose**: Provides standardized NAMASTE terminologies for Ayurveda, Siddha, and Unani systems.

**Key Features**:
- 4,500+ standardized terms
- Hierarchical structure (is-a relationships)
- Property-based filtering
- Cross-system mappings

**Sample Response**:
```json
{
  "resourceType": "CodeSystem",
  "id": "namaste-codesystem",
  "url": "http://namaste.gov.in/fhir/CodeSystem/namaste",
  "version": "1.0.0",
  "name": "NAMASTECodeSystem",
  "title": "National AYUSH Morbidity & Standardized Terminologies Electronic",
  "status": "active",
  "publisher": "Ministry of AYUSH, Government of India",
  "concept": [
    {
      "code": "NAMASTE-AY-001",
      "display": "Vata Imbalance (Vata Vikriti)",
      "definition": "Imbalance of Vata dosha causing various symptoms",
      "property": [
        {
          "code": "system",
          "valueCode": "ayurveda"
        },
        {
          "code": "icd11-tm2-mapping",
          "valueCoding": {
            "system": "http://id.who.int/icd/entity",
            "code": "TM2-001",
            "display": "Traditional Chinese Medicine - Qi Deficiency"
          }
        }
      ]
    }
  ]
}
```

### 2. Auto-Complete ValueSet Lookup

**Endpoint**: `GET /api/fhir/CodeSystem/namaste/$lookup`

**Purpose**: Provides auto-complete functionality for NAMASTE terms.

**Parameters**:
- `query` - Search term
- `system` - Traditional medicine system (ayurveda, siddha, unani, etc.)
- `category` - Term category (disorder, symptom, treatment, diagnosis)
- `severity` - Severity level (mild, moderate, severe, critical)
- `limit` - Maximum results (default: 20, max: 100)
- `offset` - Pagination offset

**Sample Request**:
```
GET /api/fhir/CodeSystem/namaste/$lookup?query=vata&system=ayurveda&category=disorder&limit=10
```

**Sample Response**:
```json
{
  "resourceType": "ValueSet",
  "expansion": {
    "contains": [
      {
        "system": "http://namaste.gov.in/fhir/CodeSystem/namaste",
        "code": "NAMASTE-AY-001",
        "display": "Vata Imbalance (Vata Vikriti)",
        "property": [
          {
            "code": "system",
            "valueCode": "ayurveda"
          }
        ]
      }
    ]
  }
}
```

### 3. ConceptMap for Translation

**Endpoint**: `GET /api/fhir/ConceptMap/namaste-to-icd11`

**Purpose**: Provides mappings between NAMASTE and ICD-11 codes.

**Key Features**:
- NAMASTE → ICD-11 TM2 mappings
- NAMASTE → ICD-11 Biomedicine mappings
- Equivalence relationships
- Confidence scoring

**Sample Response**:
```json
{
  "resourceType": "ConceptMap",
  "id": "namaste-icd11-conceptmap",
  "url": "http://namaste.gov.in/fhir/ConceptMap/namaste-to-icd11",
  "group": [
    {
      "source": "http://namaste.gov.in/fhir/CodeSystem/namaste",
      "target": "http://id.who.int/icd/entity",
      "element": [
        {
          "code": "NAMASTE-AY-001",
          "display": "Vata Imbalance (Vata Vikriti)",
          "target": [
            {
              "code": "TM2-001",
              "display": "Traditional Chinese Medicine - Qi Deficiency",
              "equivalence": "equivalent"
            },
            {
              "code": "F45.9",
              "display": "Unspecified somatoform disorder",
              "equivalence": "relatedto"
            }
          ]
        }
      ]
    }
  ]
}
```

### 4. Translation Operation

**Endpoint**: `POST /api/fhir/ConceptMap/namaste-to-icd11/$translate`

**Purpose**: Translates codes between NAMASTE and ICD-11 systems.

**Request Body**:
```json
{
  "sourceCode": "NAMASTE-AY-001",
  "sourceSystem": "namaste",
  "targetSystem": "icd11-tm2"
}
```

**Response**:
```json
{
  "resourceType": "Parameters",
  "parameter": [
    {
      "name": "result",
      "valueBoolean": true
    },
    {
      "name": "target",
      "part": [
        {
          "name": "code",
          "valueString": "TM2-001"
        },
        {
          "name": "display",
          "valueString": "Traditional Chinese Medicine - Qi Deficiency"
        },
        {
          "name": "equivalence",
          "valueString": "equivalent"
        },
        {
          "name": "confidence",
          "valueDecimal": 0.9
        }
      ]
    }
  ]
}
```

### 5. FHIR Bundle Upload for Double Coding

**Endpoint**: `POST /api/fhir/Bundle/$upload`

**Purpose**: Uploads FHIR Bundles with double-coded resources.

**Authentication**: ABHA OAuth 2.0 Bearer token required.

**Request Headers**:
```
Authorization: Bearer <ABHA_TOKEN>
Content-Type: application/fhir+json
```

**Request Body**:
```json
{
  "bundle": {
    "resourceType": "Bundle",
    "type": "collection",
    "entry": [
      {
        "resource": {
          "resourceType": "Condition",
          "id": "condition-1",
          "code": {
            "coding": [
              {
                "system": "http://namaste.gov.in/fhir/CodeSystem/namaste",
                "code": "NAMASTE-AY-001",
                "display": "Vata Imbalance (Vata Vikriti)"
              },
              {
                "system": "http://id.who.int/icd/entity",
                "code": "TM2-001",
                "display": "Traditional Chinese Medicine - Qi Deficiency"
              }
            ]
          }
        }
      }
    ]
  },
  "patientId": "patient-123",
  "consentId": "consent-456",
  "version": "1.0.0"
}
```

**Response**:
```json
{
  "resourceType": "Parameters",
  "parameter": [
    {
      "name": "success",
      "valueBoolean": true
    },
    {
      "name": "bundleId",
      "valueString": "bundle-1234567890"
    },
    {
      "name": "processedResources",
      "valueInteger": 1
    },
    {
      "name": "auditId",
      "valueString": "audit-1234567890"
    }
  ]
}
```

## Compliance with India's 2016 EHR Standards

### 1. FHIR R4 Compliance
- All resources follow FHIR R4 specification
- Proper resource structure and validation
- Standard HTTP status codes and error handling

### 2. SNOMED CT and LOINC Semantics
- Code systems use proper terminology standards
- Cross-references to SNOMED CT where applicable
- LOINC codes for laboratory and clinical observations

### 3. ISO 22600 Access Control
- Role-based access control implementation
- Audit trails for all operations
- Consent management integration

### 4. ABHA OAuth 2.0 Authentication
- Secure token-based authentication
- Integration with ABHA (Ayushman Bharat Health Account)
- Token validation and refresh

### 5. Audit and Versioning
- Comprehensive audit logging
- Version tracking for all resources
- Consent metadata preservation

## Usage Examples

### 1. Search NAMASTE Terms

```bash
curl -X GET "https://api.example.com/fhir/CodeSystem/namaste/\$lookup?query=vata&system=ayurveda&limit=10" \
  -H "Accept: application/fhir+json"
```

### 2. Translate NAMASTE to ICD-11

```bash
curl -X POST "https://api.example.com/fhir/ConceptMap/namaste-to-icd11/\$translate" \
  -H "Content-Type: application/json" \
  -H "Accept: application/fhir+json" \
  -d '{
    "sourceCode": "NAMASTE-AY-001",
    "sourceSystem": "namaste",
    "targetSystem": "icd11-tm2"
  }'
```

### 3. Upload Double-Coded Bundle

```bash
curl -X POST "https://api.example.com/fhir/Bundle/\$upload" \
  -H "Authorization: Bearer <ABHA_TOKEN>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/fhir+json" \
  -d '{
    "bundle": { ... },
    "patientId": "patient-123",
    "consentId": "consent-456",
    "version": "1.0.0"
  }'
```

## Error Handling

All endpoints return FHIR OperationOutcome resources for errors:

```json
{
  "resourceType": "OperationOutcome",
  "issue": [
    {
      "severity": "error",
      "code": "invalid",
      "details": {
        "text": "Invalid parameter value"
      }
    }
  ]
}
```

## Security Considerations

1. **Authentication**: ABHA OAuth 2.0 tokens required for sensitive operations
2. **Authorization**: Role-based access control
3. **Audit Logging**: All operations logged with timestamps and user context
4. **Data Privacy**: Patient data anonymization and consent tracking
5. **Rate Limiting**: API rate limiting to prevent abuse

## Performance Considerations

1. **Caching**: CodeSystem and ConceptMap resources cached for 1 hour
2. **Pagination**: Search results paginated with configurable limits
3. **Async Processing**: Bundle uploads processed asynchronously
4. **Database Optimization**: Indexed searches for fast lookups

## Monitoring and Health Checks

**Health Check Endpoint**: `GET /api/fhir/CodeSystem/namaste`

Returns service status including:
- NAMASTE CodeSystem availability
- ICD-11 API connectivity
- WHO Ayurveda API connectivity
- Last synchronization timestamp

## Future Enhancements

1. **Real-time Sync**: Live synchronization with WHO ICD-API
2. **Machine Learning**: AI-powered mapping suggestions
3. **Mobile Support**: Mobile-optimized API endpoints
4. **Analytics**: Usage analytics and reporting
5. **Multi-language**: Support for regional languages

## Support and Documentation

- **API Documentation**: Available at `/api/docs`
- **FHIR Conformance**: Available at `/api/fhir/metadata`
- **Support**: support@emr-integration.com
- **Issues**: GitHub Issues repository

---

This implementation provides a robust, standards-compliant foundation for integrating traditional medicine terminologies with modern EMR systems while maintaining full compliance with India's EHR standards.

