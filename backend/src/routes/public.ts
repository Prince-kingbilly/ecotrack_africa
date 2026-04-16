import { Router, Request } from 'express';
import { find } from '../db/mongodb-utils';
import { Report } from '../models';
import type { IReport } from '../models/Report';

const router = Router();

// GET /api/public/reports/map - Get reports with coordinates for map display
router.get('/reports/map', async (req: Request, res) => {
  try {
    const type = req.query.type as string;
    const severity = req.query.severity as string;
    const status = req.query.status as string;
    const limit = parseInt(req.query.limit as string) || 100;
    
    // Build filter for reports with coordinates
    const filter: any = { 
      coordinates: { $exists: true, $ne: null },
      'coordinates.latitude': { $exists: true, $ne: null },
      'coordinates.longitude': { $exists: true, $ne: null }
    };
    
    // Add optional filters
    if (type && type !== 'all') {
      filter.type = type;
    }
    if (severity && severity !== 'all') {
      filter.severity = severity;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    // Find reports with coordinates
    const reports = await find(Report, filter, {
      limit,
      sort: { createdAt: -1 },
      populate: [
        { path: 'user_id', select: 'display_name email' }
      ]
    });
    
    // Transform for map display
    const mapReports = reports.map((report: any) => ({
      id: report._id.toString(),
      title: report.title,
      type: report.type,
      severity: report.severity,
      status: report.status,
      location: report.location,
      description: report.description?.substring(0, 200), // Limit description length
      coordinates: {
        lat: report.coordinates.latitude,
        lng: report.coordinates.longitude
      },
      images: report.images?.slice(0, 1) || [], // Only first image for map preview
      category: report.category,
      tags: report.tags,
      country: report.country,
      created_at: report.createdAt.toISOString(),
      user: report.user_id ? {
        display_name: report.user_id.display_name,
        email: report.user_id.email
      } : null
    }));
    
    // Get statistics for the map
    const stats = {
      total: mapReports.length,
      by_type: {} as Record<string, number>,
      by_severity: {} as Record<string, number>,
      by_status: {} as Record<string, number>
    };
    
    mapReports.forEach(report => {
      // Count by type
      stats.by_type[report.type] = (stats.by_type[report.type] || 0) + 1;
      // Count by severity
      stats.by_severity[report.severity] = (stats.by_severity[report.severity] || 0) + 1;
      // Count by status
      stats.by_status[report.status] = (stats.by_status[report.status] || 0) + 1;
    });
    
    res.json({
      success: true,
      reports: mapReports,
      stats,
      filters: {
        type,
        severity, 
        status,
        limit
      }
    });
  } catch (error: any) {
    console.error('Get map reports error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;
