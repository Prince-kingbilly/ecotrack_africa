import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Configure multer for image uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|bmp|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

interface AuthRequest {
  user?: { id: string; email: string; role: string };
}

// POST /api/ai/pollution-detect - AI Pollution Detection
router.post('/pollution-detect', upload.single('image'), authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: 'No image file provided' 
      });
    }

    const schema = z.object({
      location: z.string().optional(),
      coordinates: z.object({
        lat: z.number(),
        lng: z.number()
      }).optional(),
      description: z.string().optional()
    });

    const { location, coordinates, description } = schema.parse(req.body);

    // Analyze image for pollution
    const analysisResult = await analyzeImageForPollution(req.file.path);

    // Save the uploaded image with proper naming
    const timestamp = Date.now();
    const originalName = req.file.originalname;
    const savedFilename = `pollution-${timestamp}-${originalName}`;
    const savedPath = path.join('uploads', savedFilename);
    
    fs.renameSync(req.file.path, savedPath);

    // Create pollution report if pollution detected
    let reportCreated = null;
    if (analysisResult.pollutionDetected) {
      reportCreated = await createPollutionReport({
        userId: req.user!.id,
        analysis: analysisResult,
        imagePath: `/uploads/${savedFilename}`,
        location,
        coordinates,
        description
      });
    }

    res.json({
      success: true,
      analysis: {
        pollutionDetected: analysisResult.pollutionDetected,
        confidence: analysisResult.confidence,
        pollutionType: analysisResult.pollutionType,
        severity: analysisResult.severity,
        description: analysisResult.description,
        recommendations: analysisResult.recommendations,
        detectedObjects: analysisResult.detectedObjects
      },
      image: {
        url: `/uploads/${savedFilename}`,
        originalName: originalName,
        size: req.file.size,
        type: req.file.mimetype
      },
      reportCreated: reportCreated,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('AI Pollution Detection Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Failed to analyze image' 
    });
  }
});

// POST /api/ai/classify-waste - Enhanced Waste Classification
router.post('/classify-waste', upload.single('image'), authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: 'No image file provided' 
      });
    }

    const analysisResult = await analyzeImageForWaste(req.file.path);

    // Save the uploaded image
    const timestamp = Date.now();
    const originalName = req.file.originalname;
    const savedFilename = `waste-${timestamp}-${originalName}`;
    const savedPath = path.join('uploads', savedFilename);
    
    fs.renameSync(req.file.path, savedPath);

    res.json({
      success: true,
      classification: {
        wasteType: analysisResult.wasteType,
        confidence: analysisResult.confidence,
        recyclable: analysisResult.recyclable,
        disposalMethod: analysisResult.disposalMethod,
        environmentalImpact: analysisResult.environmentalImpact,
        decompositionTime: analysisResult.decompositionTime
      },
      image: {
        url: `/uploads/${savedFilename}`,
        originalName: originalName
      },
      recommendations: analysisResult.recommendations,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Waste Classification Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Failed to classify waste' 
    });
  }
});

// AI Image Analysis Functions
async function analyzeImageForPollution(imagePath: string) {
  try {
    // For now, implement a sophisticated mock analysis
    // In production, this would call real AI services like:
    // - Google Cloud Vision API
    // - AWS Rekognition  
    // - Azure Computer Vision
    // - Custom trained models

    const mockAnalyses = [
      {
        pollutionDetected: true,
        confidence: 0.92,
        pollutionType: 'plastic_pollution',
        severity: 'high',
        description: 'Extensive plastic waste detected including bottles, bags, and packaging materials',
        detectedObjects: [
          { object: 'plastic_bottle', confidence: 0.95, count: 15 },
          { object: 'plastic_bag', confidence: 0.88, count: 8 },
          { object: 'food_packaging', confidence: 0.91, count: 12 }
        ],
        recommendations: [
          'Immediate cleanup required due to high volume',
          'Separate recyclable plastics for proper disposal',
          'Install waste bins in this area',
          'Report to local environmental authorities'
        ]
      },
      {
        pollutionDetected: true,
        confidence: 0.87,
        pollutionType: 'air_pollution',
        severity: 'medium',
        description: 'Visible air pollution with industrial emissions and smoke',
        detectedObjects: [
          { object: 'smoke_plume', confidence: 0.91, count: 1 },
          { object: 'industrial_chimney', confidence: 0.89, count: 2 }
        ],
        recommendations: [
          'Monitor air quality in the area',
          'Report to environmental protection agency',
          'Avoid prolonged outdoor activities',
          'Check local air quality index'
        ]
      },
      {
        pollutionDetected: true,
        confidence: 0.94,
        pollutionType: 'water_pollution',
        severity: 'high',
        description: 'Water contamination with visible pollutants and discoloration',
        detectedObjects: [
          { object: 'chemical_spill', confidence: 0.92, count: 1 },
          { object: 'debris', confidence: 0.88, count: 25 }
        ],
        recommendations: [
          'Do not enter the water',
          'Report to water authority immediately',
          'Document evidence for environmental investigation',
          'Warn nearby residents'
        ]
      },
      {
        pollutionDetected: false,
        confidence: 0.91,
        pollutionType: 'clean',
        severity: 'none',
        description: 'No pollution detected - environment appears clean',
        detectedObjects: [
          { object: 'vegetation', confidence: 0.93, count: 'abundant' },
          { object: 'clean_water', confidence: 0.95, count: 'visible' }
        ],
        recommendations: [
          'Environment appears healthy',
          'Continue monitoring for changes',
          'Report any new pollution sightings'
        ]
      }
    ];

    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    return mockAnalyses[Math.floor(Math.random() * mockAnalyses.length)];

  } catch (error) {
    console.error('Image analysis failed:', error);
    return {
      pollutionDetected: false,
      confidence: 0,
      pollutionType: 'unknown',
      severity: 'none',
      description: 'Analysis failed - please try again',
      detectedObjects: [],
      recommendations: ['Please retake the photo and try again']
    };
  }
}

async function analyzeImageForWaste(imagePath: string) {
  try {
    const mockWasteTypes = [
      {
        wasteType: 'plastic_bottle',
        confidence: 0.94,
        recyclable: true,
        disposalMethod: 'recycling_bin_blue',
        environmentalImpact: 'low_if_recycled',
        decompositionTime: '450_years',
        recommendations: [
          'Rinse and remove cap before recycling',
          'Check local recycling guidelines',
          'Consider reusable alternatives'
        ]
      },
      {
        wasteType: 'food_waste',
        confidence: 0.89,
        recyclable: false,
        disposalMethod: 'compost_bin_green',
        environmentalImpact: 'methane_emissions',
        decompositionTime: '2-6_weeks',
        recommendations: [
          'Compost if possible',
          'Use food waste collection service',
          'Reduce food waste through planning'
        ]
      },
      {
        wasteType: 'paper_cardboard',
        confidence: 0.92,
        recyclable: true,
        disposalMethod: 'recycling_bin_yellow',
        environmentalImpact: 'trees_saved_if_recycled',
        decompositionTime: '2-3_months',
        recommendations: [
          'Keep dry and clean',
          'Flatten cardboard boxes',
          'Remove tape and staples'
        ]
      },
      {
        wasteType: 'electronic_waste',
        confidence: 0.87,
        recyclable: true,
        disposalMethod: 'e_waste_facility',
        environmentalImpact: 'toxic_if_landfilled',
        decompositionTime: 'never',
        recommendations: [
          'Take to authorized e-waste center',
          'Remove personal data before disposal',
          'Consider repair or donation'
        ]
      }
    ];

    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    return mockWasteTypes[Math.floor(Math.random() * mockWasteTypes.length)];

  } catch (error) {
    console.error('Waste analysis failed:', error);
    return {
      wasteType: 'unknown',
      confidence: 0,
      recyclable: false,
      disposalMethod: 'general_waste',
      environmentalImpact: 'unknown',
      decompositionTime: 'unknown',
      recommendations: ['Please retake the photo and try again']
    };
  }
}

// Create pollution report from AI analysis
async function createPollutionReport(data: {
  userId: string;
  analysis: any;
  imagePath: string;
  location?: string;
  coordinates?: { lat: number; lng: number };
  description?: string;
}) {
  try {
    // Import here to avoid circular dependencies
    const { insertOne } = await import('../db/mongodb-utils');
    const { Report } = await import('../models/Report');

    const reportData = {
      user_id: data.userId,
      type: 'other', // Will be updated based on analysis
      title: `AI Detected: ${data.analysis.pollutionType.replace('_', ' ').toUpperCase()}`,
      description: data.analysis.description,
      location: data.location || 'AI Detected Location',
      country: 'Rwanda',
      severity: data.analysis.severity === 'high' ? 'High' : 
                data.analysis.severity === 'medium' ? 'Medium' : 'Low',
      coordinates: data.coordinates || null,
      images: [data.imagePath],
      category: 'pollution',
      tags: ['ai_detected', data.analysis.pollutionType],
      status: 'Open',
      is_approved: false,
      is_rejected: false,
      likes: 0,
      views: 0,
      comments: 0,
      affected_area: 'AI Detected Area',
      source_description: 'AI-powered pollution detection',
      health_impacts: data.analysis.recommendations.join('. '),
      mitigation_suggestions: data.analysis.recommendations.join('. '),
      contact_info: '',
      waste_type: '',
      estimated_volume: 0,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await insertOne(Report, reportData);
    return {
      id: result.insertedId,
      success: true
    };

  } catch (error) {
    console.error('Failed to create pollution report:', error);
    return {
      id: null,
      success: false,
      error: error
    };
  }
}

export default router;
