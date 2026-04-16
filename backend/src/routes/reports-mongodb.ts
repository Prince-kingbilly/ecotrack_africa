import { Router, Request } from 'express';
import { z } from 'zod';
import { ObjectId } from 'mongodb';
import { 
  insertOne, 
  find, 
  findOne, 
  updateOne,
  deleteOne,
  count,
  paginate 
} from '../db/mongodb-utils';
import { 
  Report, 
  User,
  ReportLike,
  ReportComment,
  ReportView,
  WasteBin,
  ReportValidation
} from '../models';
import type { IReport } from '../models/Report';
import { authMiddleware } from '../middleware/auth';

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string; display_name?: string };
}

// Helper to convert to ObjectId safely
const toObjectId = (id: string): ObjectId | null => {
  try {
    if (ObjectId.isValid(id) && id.length === 24) {
      return new ObjectId(id);
    }
    return null;
  } catch {
    return null;
  }
};

// Helper function to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// ==================== WASTE BINS ENDPOINTS ====================

// GET /api/reports/waste-bins - Get all waste bins for map
router.get('/waste-bins', async (req: Request, res) => {
  try {
    const { type, status, fillLevel, limit = 200 } = req.query;
    
    const filter: any = {};
    
    if (type && type !== 'all' && type !== 'undefined') {
      filter.type = type;
    }
    if (status && status !== 'all' && status !== 'undefined') {
      filter.status = status;
    }
    if (fillLevel && fillLevel !== 'all' && fillLevel !== 'undefined') {
      if (fillLevel === 'high') {
        filter.current_fill = { $gte: 80 };
      } else if (fillLevel === 'medium') {
        filter.current_fill = { $gte: 40, $lt: 80 };
      } else if (fillLevel === 'low') {
        filter.current_fill = { $lt: 40 };
      }
    }
    
    const bins = await find(WasteBin, filter, {
      limit: parseInt(limit as string),
      sort: { created_at: -1 }
    });
    
    const transformedBins = bins.map((bin: any) => ({
      _id: bin._id.toString(),
      id: bin._id.toString(),
      name: bin.name || `Waste Bin ${bin._id}`,
      type: bin.type || 'general',
      location: bin.location || 'Unknown',
      coordinates: bin.coordinates ? {
        lat: bin.coordinates.latitude,
        lng: bin.coordinates.longitude
      } : null,
      status: bin.status || 'active',
      current_fill: bin.current_fill || 0,
      capacity: bin.capacity || 1000,
      last_emptied: bin.last_emptied,
      address: bin.address || '',
      district: bin.district || '',
      sector: bin.sector || '',
      phone: bin.phone || '',
      operating_hours: bin.operating_hours || '24/7',
      created_at: bin.created_at || bin.createdAt
    })).filter(bin => bin.coordinates !== null);
    
    // Calculate statistics
    const stats = {
      total: transformedBins.length,
      active: transformedBins.filter(b => b.status === 'active').length,
      maintenance: transformedBins.filter(b => b.status === 'maintenance').length,
      full: transformedBins.filter(b => b.current_fill >= 90).length,
      by_type: {} as Record<string, number>,
      avg_fill_level: transformedBins.length > 0 
        ? Math.round(transformedBins.reduce((sum, b) => sum + (b.current_fill || 0), 0) / transformedBins.length)
        : 0
    };
    
    transformedBins.forEach(bin => {
      stats.by_type[bin.type] = (stats.by_type[bin.type] || 0) + 1;
    });
    
    res.json({
      success: true,
      bins: transformedBins,
      stats,
      total: transformedBins.length
    });
  } catch (error: any) {
    console.error('Get waste bins error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/reports/waste-bins/nearby - Find nearby waste bins
router.get('/waste-bins/nearby', async (req: Request, res) => {
  try {
    const { lat, lng, radius = 5, type } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ 
        success: false, 
        error: 'Latitude and longitude are required' 
      });
    }
    
    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lng as string);
    const searchRadius = parseFloat(radius as string);
    
    // Find all bins first, then filter by distance
    const filter: any = {};
    if (type && type !== 'all' && type !== 'undefined') {
      filter.type = type;
    }
    
    const allBins = await find(WasteBin, filter, { limit: 100 });
    
    // Calculate distance for each bin
    const binsWithDistance = allBins
      .filter((bin: any) => bin.coordinates && bin.coordinates.latitude && bin.coordinates.longitude)
      .map((bin: any) => {
        const distance = calculateDistance(
          latitude, 
          longitude, 
          bin.coordinates.latitude, 
          bin.coordinates.longitude
        );
        return {
          _id: bin._id.toString(),
          id: bin._id.toString(),
          name: bin.name || `Waste Bin ${bin._id}`,
          type: bin.type || 'general',
          location: bin.location || 'Unknown',
          coordinates: {
            lat: bin.coordinates.latitude,
            lng: bin.coordinates.longitude
          },
          status: bin.status || 'active',
          current_fill: bin.current_fill || 0,
          capacity: bin.capacity || 1000,
          address: bin.address || '',
          operating_hours: bin.operating_hours || '24/7',
          distance: Math.round(distance * 100) / 100,
          distance_unit: 'km'
        };
      })
      .filter(bin => bin.distance <= searchRadius);
    
    // Sort by distance
    binsWithDistance.sort((a, b) => a.distance - b.distance);
    
    res.json({
      success: true,
      bins: binsWithDistance,
      search_center: { lat: latitude, lng: longitude },
      search_radius: searchRadius,
      total: binsWithDistance.length
    });
  } catch (error: any) {
    console.error('Find nearby waste bins error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// POST /api/reports/waste-bins - Create a new waste bin (admin only)
router.post('/waste-bins', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { 
      name, 
      type, 
      location, 
      coordinates, 
      address,
      district,
      sector,
      capacity,
      operating_hours,
      phone
    } = req.body;
    
    // Check if user is admin
    const user = await findOne(User, { _id: req.user!.id });
    if (user?.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Only admins can create waste bins' 
      });
    }
    
    if (!coordinates || !coordinates.latitude || !coordinates.longitude) {
      return res.status(400).json({ 
        success: false, 
        error: 'Coordinates are required' 
      });
    }
    
    const binData = {
      name: name || `Waste Bin ${Date.now()}`,
      type: type || 'general',
      location: location || '',
      coordinates: {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      },
      address: address || '',
      district: district || '',
      sector: sector || '',
      capacity: capacity || 1000,
      current_fill: 0,
      status: 'active',
      operating_hours: operating_hours || '24/7',
      phone: phone || '',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const result = await insertOne(WasteBin, binData);
    
    res.status(201).json({
      success: true,
      message: 'Waste bin created successfully',
      bin: {
        id: result.insertedId,
        ...binData
      }
    });
  } catch (error: any) {
    console.error('Create waste bin error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// PATCH /api/reports/waste-bins/:id - Update waste bin
router.patch('/waste-bins/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const binId = req.params.id;
    const { current_fill, status } = req.body;
    
    const updateData: any = { updated_at: new Date() };
    if (current_fill !== undefined) updateData.current_fill = current_fill;
    if (status !== undefined) updateData.status = status;
    
    const result = await updateOne(WasteBin, { _id: binId }, updateData);
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'Waste bin not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Waste bin updated successfully'
    });
  } catch (error: any) {
    console.error('Update waste bin error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== WASTE REPORTS ENDPOINTS ====================

// GET /api/reports/waste - Get waste reports for map
router.get('/waste', async (req: Request, res) => {
  try {
    const { status, category, location, severity } = req.query;
    
    const filter: any = {
      type: { $in: ['waste', 'illegal_dumping', 'recycling', 'landfill'] }
    };
    
    if (status && status !== 'undefined' && status !== 'all') {
      filter.status = status;
    }
    if (category && category !== 'undefined' && category !== 'all') {
      filter.category = category;
    }
    if (severity && severity !== 'undefined' && severity !== 'all') {
      filter.severity = severity;
    }
    if (location && location !== 'undefined') {
      filter.$or = [
        { location: { $regex: location, $options: 'i' } },
        { title: { $regex: location, $options: 'i' } }
      ];
    }
    
    const wasteReports = await find(Report, filter, {
      sort: { created_at: -1 },
      limit: 200
    });
    
    const transformedReports = wasteReports.map((report: any) => ({
      _id: report._id.toString(),
      id: report._id.toString(),
      type: report.type,
      category: report.category || 'general',
      title: report.title,
      description: report.description,
      location: report.location,
      gps_coordinates: report.coordinates ? `${report.coordinates.latitude}, ${report.coordinates.longitude}` : '',
      lat: report.coordinates?.latitude || 0,
      lng: report.coordinates?.longitude || 0,
      status: report.status || 'Open',
      severity: report.severity || 'Medium',
      waste_type: report.waste_type || 'mixed',
      estimated_volume: report.estimated_volume || 0,
      images: report.images || [],
      tags: report.tags || [],
      likes: report.likes || 0,
      comments: report.comments || 0,
      views: report.views || 0,
      created_at: report.created_at || report.createdAt,
      user_id: report.user_id
    }));
    
    const stats = {
      total: transformedReports.length,
      open: transformedReports.filter(r => r.status === 'Open').length,
      investigating: transformedReports.filter(r => r.status === 'Investigating').length,
      resolved: transformedReports.filter(r => r.status === 'Resolved').length,
      by_category: {} as Record<string, number>,
      by_severity: {} as Record<string, number>
    };
    
    transformedReports.forEach(report => {
      stats.by_category[report.category] = (stats.by_category[report.category] || 0) + 1;
      stats.by_severity[report.severity] = (stats.by_severity[report.severity] || 0) + 1;
    });
    
    res.json({
      success: true,
      data: transformedReports,
      stats,
      total: transformedReports.length
    });
  } catch (error: any) {
    console.error('Error fetching waste reports:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// GET /api/reports/waste/stats - Get waste statistics
router.get('/waste/stats', async (req: Request, res) => {
  try {
    const wasteReports = await find(Report, {
      type: { $in: ['waste', 'illegal_dumping', 'recycling', 'landfill'] }
    });
    
    const wasteBins = await find(WasteBin, {});
    
    const stats = {
      total_reports: wasteReports.length,
      open_reports: wasteReports.filter(r => r.status === 'Open').length,
      investigating_reports: wasteReports.filter(r => r.status === 'Investigating').length,
      resolved_reports: wasteReports.filter(r => r.status === 'Resolved').length,
      total_bins: wasteBins.length,
      active_bins: wasteBins.filter(b => b.status === 'active').length,
      full_bins: wasteBins.filter(b => (b.current_fill || 0) >= 90).length,
      avg_fill_level: wasteBins.length > 0 
        ? Math.round(wasteBins.reduce((sum, b) => sum + (b.current_fill || 0), 0) / wasteBins.length)
        : 0,
      by_category: {} as Record<string, number>,
      by_waste_type: {} as Record<string, number>
    };
    
    wasteReports.forEach(report => {
      stats.by_category[report.category || 'general'] = (stats.by_category[report.category || 'general'] || 0) + 1;
      stats.by_waste_type[report.waste_type || 'mixed'] = (stats.by_waste_type[report.waste_type || 'mixed'] || 0) + 1;
    });
    
    res.json({
      success: true,
      stats
    });
  } catch (error: any) {
    console.error('Get waste stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== COMBINED MAP ENDPOINT ====================

// GET /api/reports/map/all - Get all map data (reports + waste bins)
router.get('/map/all', async (req: Request, res) => {
  try {
    const { bounds, type } = req.query;
    
    // Parse bounds if provided
    let latMin = -90, latMax = 90, lngMin = -180, lngMax = 180;
    if (bounds) {
      try {
        const boundsObj = JSON.parse(bounds as string);
        if (boundsObj.south && boundsObj.north && boundsObj.west && boundsObj.east) {
          latMin = boundsObj.south;
          latMax = boundsObj.north;
          lngMin = boundsObj.west;
          lngMax = boundsObj.east;
        }
      } catch (e) {
        // Invalid bounds, ignore
      }
    }
    
    // Fetch reports with coordinates
    const reportsFilter: any = {
      coordinates: { $exists: true, $ne: null },
      'coordinates.latitude': { $gte: latMin, $lte: latMax },
      'coordinates.longitude': { $gte: lngMin, $lte: lngMax }
    };
    
    if (type && type !== 'all' && type !== 'undefined') {
      reportsFilter.type = type;
    }
    
    const reports = await find(Report, reportsFilter, {
      limit: 500,
      sort: { created_at: -1 }
    });
    
    // Fetch waste bins with coordinates
    const binsFilter: any = {
      coordinates: { $exists: true, $ne: null },
      'coordinates.latitude': { $gte: latMin, $lte: latMax },
      'coordinates.longitude': { $gte: lngMin, $lte: lngMax }
    };
    
    const bins = await find(WasteBin, binsFilter, {
      limit: 500
    });
    
    // Transform reports for map
    const mapReports = reports.map((report: any) => ({
      _id: report._id.toString(),
      type: 'report',
      category: report.type,
      title: report.title,
      description: (report.description || '').substring(0, 200),
      coordinates: {
        lat: report.coordinates.latitude,
        lng: report.coordinates.longitude
      },
      status: report.status || 'Open',
      severity: report.severity || 'Medium',
      likes: report.likes || 0,
      comments: report.comments || 0,
      created_at: report.created_at || report.createdAt,
      icon: getIconForType(report.type)
    }));
    
    // Transform bins for map
    const mapBins = bins.map((bin: any) => ({
      _id: bin._id.toString(),
      type: 'bin',
      category: bin.type || 'general',
      name: bin.name || 'Waste Bin',
      coordinates: {
        lat: bin.coordinates.latitude,
        lng: bin.coordinates.longitude
      },
      status: bin.status || 'active',
      current_fill: bin.current_fill || 0,
      capacity: bin.capacity || 1000,
      address: bin.address || '',
      operating_hours: bin.operating_hours || '24/7',
      icon: getIconForWasteBin(bin.type)
    }));
    
    res.json({
      success: true,
      reports: mapReports,
      bins: mapBins,
      total_reports: mapReports.length,
      total_bins: mapBins.length
    });
  } catch (error: any) {
    console.error('Get combined map data error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Helper function to get icon for report type
function getIconForType(type: string): string {
  const icons: Record<string, string> = {
    waste: 'trash',
    air: 'cloud',
    water: 'droplet',
    noise: 'volume',
    chemical: 'beaker',
    illegal_dumping: 'alert-triangle',
    recycling: 'recycle',
    landfill: 'mountain'
  };
  return icons[type] || 'map-pin';
}

// Helper function to get icon for waste bin type
function getIconForWasteBin(type: string): string {
  const icons: Record<string, string> = {
    general: 'trash',
    recycling: 'recycle',
    organic: 'leaf',
    hazardous: 'alert-triangle',
    electronic: 'cpu'
  };
  return icons[type] || 'trash';
}

// ==================== POLLUTION REPORT ENDPOINTS ====================

// POST /api/reports - Create new report (updated to handle waste reports)
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { 
      type, 
      title, 
      description, 
      location, 
      country, 
      severity,
      coordinates,
      images,
      category,
      tags,
      affected_area,
      source_description,
      health_impacts,
      mitigation_suggestions,
      contact_info,
      waste_type,
      estimated_volume
    } = req.body;

    const user_id = req.user!.id;
    
    const reportData: any = {
      user_id,
      type: type || 'other',
      title: title || 'Untitled',
      description: description || '',
      location: location || '',
      country: country || 'Rwanda',
      severity: severity || 'Medium',
      coordinates: coordinates || null,
      images: images || [],
      category: category || '',
      tags: tags || [],
      status: 'Open',
      is_approved: false,
      is_rejected: false,
      likes: 0,
      views: 0,
      comments: 0,
      affected_area: affected_area || '',
      source_description: source_description || '',
      health_impacts: health_impacts || '',
      mitigation_suggestions: mitigation_suggestions || '',
      contact_info: contact_info || '',
      waste_type: waste_type || '',
      estimated_volume: estimated_volume || 0,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await insertOne(Report, reportData);
    
    res.status(201).json({ 
      success: true,
      report: {
        id: result.insertedId,
        ...reportData
      }
    });
  } catch (error: any) {
    console.error('Report creation error:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/reports/map - Get reports for map display
router.get('/map', async (req: Request, res) => {
  try {
    const type = req.query.type as string;
    const severity = req.query.severity as string;
    const status = req.query.status as string;
    const limit = parseInt(req.query.limit as string) || 200;
    
    const filter: any = { 
      coordinates: { $exists: true, $ne: null }
    };
    
    if (type && type !== 'all' && type !== 'undefined') {
      filter.type = type;
    }
    if (severity && severity !== 'all' && severity !== 'undefined') {
      filter.severity = severity;
    }
    if (status && status !== 'all' && status !== 'undefined') {
      filter.status = status;
    }
    
    const reports = await find(Report, filter, {
      limit,
      sort: { created_at: -1 }
    });
    
    const mapReports = reports.map((report: any) => ({
      _id: report._id.toString(),
      id: report._id.toString(),
      title: report.title || 'Untitled',
      type: report.type || 'other',
      severity: report.severity || 'Medium',
      status: report.status || 'Open',
      location: report.location || 'Unknown',
      description: (report.description || '').substring(0, 200),
      gps_coordinates: report.coordinates ? `${report.coordinates.latitude}, ${report.coordinates.longitude}` : '',
      coordinates: report.coordinates ? {
        lat: report.coordinates.latitude,
        lng: report.coordinates.longitude
      } : null,
      affected_area: report.affected_area || '',
      source_description: report.source_description || '',
      health_impacts: report.health_impacts || '',
      mitigation_suggestions: report.mitigation_suggestions || '',
      likes: report.likes || 0,
      comments: report.comments || 0,
      views: report.views || 0,
      created_at: report.created_at || report.createdAt,
      images: report.images || []
    })).filter(report => report.coordinates !== null);
    
    res.json({
      success: true,
      reports: mapReports,
      total: mapReports.length
    });
  } catch (error: any) {
    console.error('Get map reports error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET /api/reports/pollution - Get pollution reports
router.get('/pollution', async (req: Request, res) => {
  try {
    const { status, type, location, severity } = req.query;
    
    const filter: any = {
      type: { $in: ['air', 'water', 'noise', 'chemical', 'soil'] }
    };
    
    if (status && status !== 'undefined' && status !== 'all') {
      filter.status = status;
    }
    if (type && type !== 'undefined' && type !== 'all') {
      filter.type = type;
    }
    if (severity && severity !== 'undefined' && severity !== 'all') {
      filter.severity = severity;
    }
    if (location && location !== 'undefined') {
      filter.$or = [
        { location: { $regex: location, $options: 'i' } },
        { title: { $regex: location, $options: 'i' } }
      ];
    }
    
    const pollutionReports = await find(Report, filter, {
      sort: { created_at: -1 },
      limit: 200
    });
    
    const transformedReports = pollutionReports.map((report: any) => ({
      _id: report._id.toString(),
      id: report._id.toString(),
      type: report.type,
      pollution_type: report.type,
      severity: report.severity || 'Medium',
      severity_level: (report.severity || 'Medium').toLowerCase(),
      title: report.title,
      description: report.description,
      location: report.location,
      gps_coordinates: report.coordinates ? `${report.coordinates.latitude}, ${report.coordinates.longitude}` : '',
      lat: report.coordinates?.latitude || 0,
      lng: report.coordinates?.longitude || 0,
      status: report.status || 'Open',
      affected_area: report.affected_area,
      source_description: report.source_description,
      health_impacts: report.health_impacts,
      mitigation_suggestions: report.mitigation_suggestions,
      likes: report.likes || 0,
      comments: report.comments || 0,
      views: report.views || 0,
      created_at: report.created_at || report.createdAt,
      user_id: report.user_id
    }));
    
    const stats = {
      total_reports: transformedReports.length,
      pending_reports: transformedReports.filter(r => r.status === 'pending').length,
      investigating: transformedReports.filter(r => r.status === 'investigating').length,
      resolved: transformedReports.filter(r => r.status === 'resolved').length,
      air_pollution: transformedReports.filter(r => r.type === 'air').length,
      water_pollution: transformedReports.filter(r => r.type === 'water').length,
      noise_pollution: transformedReports.filter(r => r.type === 'noise').length,
      soil_pollution: transformedReports.filter(r => r.type === 'soil').length,
      chemical_pollution: transformedReports.filter(r => r.type === 'chemical').length,
      high_severity: transformedReports.filter(r => r.severity === 'High').length,
      medium_severity: transformedReports.filter(r => r.severity === 'Medium').length,
      low_severity: transformedReports.filter(r => r.severity === 'Low').length
    };
    
    res.json({
      success: true,
      data: transformedReports,
      stats,
      total: transformedReports.length
    });
  } catch (error: any) {
    console.error('Error fetching pollution reports:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// GET /api/reports/pollution/stats - Get pollution statistics
router.get('/pollution/stats', async (req: Request, res) => {
  try {
    const allReports = await find(Report, {});
    
    const stats = {
      total_reports: allReports.length,
      pending_reports: allReports.filter(r => r.status === 'pending').length,
      investigating: allReports.filter(r => r.status === 'investigating').length,
      resolved: allReports.filter(r => r.status === 'resolved').length,
      air_pollution: allReports.filter(r => r.type === 'air').length,
      water_pollution: allReports.filter(r => r.type === 'water').length,
      noise_pollution: allReports.filter(r => r.type === 'noise').length,
      soil_pollution: allReports.filter(r => r.type === 'soil').length,
      light_pollution: allReports.filter(r => r.type === 'light').length,
      chemical_pollution: allReports.filter(r => r.type === 'chemical').length,
      high_severity: allReports.filter(r => r.severity === 'High').length,
      medium_severity: allReports.filter(r => r.severity === 'Medium').length,
      low_severity: allReports.filter(r => r.severity === 'Low').length
    };
    
    res.json({
      success: true,
      stats
    });
  } catch (error: any) {
    console.error('Get pollution stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== LIKES ENDPOINTS ====================

// POST /api/reports/:id/like - Like/unlike a report
router.post('/:id/like', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user!.id;

    // Try to find report by string ID or ObjectId
    let report = await findOne(Report, { _id: reportId });
    if (!report && toObjectId(reportId)) {
      report = await findOne(Report, { _id: toObjectId(reportId) });
    }
    
    if (!report) {
      return res.status(404).json({ 
        success: false,
        error: 'Report not found' 
      });
    }

    const existingLike = await findOne(ReportLike, { 
      report_id: reportId, 
      user_id: userId,
      deleted_at: { $exists: false }
    });

    if (existingLike) {
      await updateOne(ReportLike, 
        { _id: existingLike._id },
        { $set: { deleted_at: new Date() } }
      );
      
      const newLikeCount = (report.likes || 0) - 1;
      await updateOne(Report, { _id: report._id }, { $set: { likes: newLikeCount } });

      res.json({
        success: true,
        message: 'Report unliked',
        liked: false,
        likes_count: newLikeCount
      });
    } else {
      await insertOne(ReportLike, {
        report_id: reportId,
        user_id: userId,
        created_at: new Date()
      });

      const newLikeCount = (report.likes || 0) + 1;
      await updateOne(Report, { _id: report._id }, { $set: { likes: newLikeCount } });

      res.json({
        success: true,
        message: 'Report liked',
        liked: true,
        likes_count: newLikeCount
      });
    }
  } catch (error: any) {
    console.error('Like report error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// GET /api/reports/:id/liked - Check if user liked a report
router.get('/:id/liked', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user!.id;

    const like = await findOne(ReportLike, { 
      report_id: reportId, 
      user_id: userId,
      deleted_at: { $exists: false }
    });

    res.json({
      success: true,
      liked: !!like
    });
  } catch (error: any) {
    console.error('Check like status error:', error);
    res.status(500).json({ 
      success: false,
      liked: false,
      error: error.message 
    });
  }
});

// ==================== COMMENTS ENDPOINTS ====================

// POST /api/reports/:id/comments - Add comment to report
router.post('/:id/comments', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user!.id;
    const { content, parent_id } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    // Find report by ID
    let report = await findOne(Report, { _id: reportId });
    if (!report && toObjectId(reportId)) {
      report = await findOne(Report, { _id: toObjectId(reportId) });
    }
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Create comment
    const commentData = {
      report_id: reportId,
      user_id: userId,
      content: content.trim(),
      parent_id: parent_id || null,
      likes: [],
      like_count: 0,
      is_edited: false,
      is_deleted: false,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await insertOne(ReportComment, commentData);
    
    // Increment comments count on report
    const newCommentsCount = (report.comments || 0) + 1;
    await updateOne(Report, { _id: report._id }, { $set: { comments: newCommentsCount } });

    // Get user info for response
    const user = await findOne(User, { _id: userId });
    const userDisplayName = user?.display_name || user?.email || 'Anonymous';

    const newComment = {
      _id: result._id,
      report_id: reportId,
      user_id: userId,
      user: {
        display_name: userDisplayName,
        email: user?.email,
        avatar: user?.avatar
      },
      content: content.trim(),
      parent_id: parent_id || null,
      likes: [],
      like_count: 0,
      is_edited: false,
      is_deleted: false,
      created_at: new Date(),
      updated_at: new Date(),
      replies: []
    };

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: newComment,
      total_comments: newCommentsCount
    });
  } catch (error: any) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/reports/:id/comments - Get all comments for a report
router.get('/:id/comments', async (req: Request, res) => {
  try {
    const reportId = req.params.id;
    
    // Find report by ID
    let report = await findOne(Report, { _id: reportId });
    if (!report && toObjectId(reportId)) {
      report = await findOne(Report, { _id: toObjectId(reportId) });
    }
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Get all comments for this report
    const allComments = await find(ReportComment, { 
      report_id: reportId, 
      is_deleted: false
    }, {
      sort: { created_at: -1 }
    });

    // Separate top-level comments and replies
    const topLevelComments = allComments.filter(c => !c.parent_id);
    const replies = allComments.filter(c => c.parent_id);

    // Get user info for each comment and attach replies
    const commentsWithData = await Promise.all(topLevelComments.map(async (comment: any) => {
      const user = await findOne(User, { _id: comment.user_id });
      
      // Get replies for this comment
      const commentReplies = replies
        .filter(reply => reply.parent_id === comment._id)
        .map(async (reply: any) => {
          const replyUser = await findOne(User, { _id: reply.user_id });
          return {
            ...reply,
            _id: reply._id,
            user: {
              display_name: replyUser?.display_name || replyUser?.email || 'Anonymous',
              email: replyUser?.email,
              avatar: replyUser?.avatar
            }
          };
        });
      
      const resolvedReplies = await Promise.all(commentReplies);
      
      return {
        ...comment,
        _id: comment._id,
        user: {
          display_name: user?.display_name || user?.email || 'Anonymous',
          email: user?.email,
          avatar: user?.avatar
        },
        replies: resolvedReplies,
        like_count: comment.like_count || 0
      };
    }));

    res.json({
      success: true,
      comments: commentsWithData,
      total: commentsWithData.length
    });
  } catch (error: any) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to get comments: ' + error.message });
  }
});

// DELETE /api/reports/comments/:commentId - Delete a comment
router.delete('/comments/:commentId', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user!.id;

    const comment = await findOne(ReportComment, { _id: commentId });
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }

    // Soft delete the comment
    await updateOne(ReportComment, { _id: commentId }, {
      $set: {
        is_deleted: true,
        updated_at: new Date()
      }
    });

    // Decrement comments count on the report
    await updateOne(Report, { _id: comment.report_id }, { $inc: { comments: -1 } });

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

// ==================== USER REPORTS ENDPOINTS ====================

// GET /api/reports/user/pollution-reports - Get user's pollution reports
router.get('/user/pollution-reports', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    
    const reports = await find(Report, { 
      user_id: userId,
      type: { $in: ['air', 'water', 'noise', 'chemical', 'soil'] }
    }, {
      sort: { created_at: -1 }
    });
    
    const transformedReports = reports.map((report: any) => ({
      id: report._id.toString(),
      type: report.type,
      pollution_type: report.type,
      severity_level: (report.severity || 'Medium').toLowerCase(),
      title: report.title,
      description: report.description,
      location: report.location,
      status: report.status || 'Open',
      likes: report.likes || 0,
      comments: report.comments || 0,
      views: report.views || 0,
      created_at: report.created_at || report.createdAt,
      gps_coordinates: report.coordinates ? `${report.coordinates.latitude}, ${report.coordinates.longitude}` : ''
    }));
    
    res.json({
      success: true,
      data: transformedReports,
      total: transformedReports.length
    });
  } catch (error: any) {
    console.error('Get user pollution reports error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// GET /api/reports/user/reports - Get all user reports
router.get('/user/reports', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    
    const reports = await find(Report, { user_id: userId }, {
      sort: { created_at: -1 }
    });
    
    res.json({
      success: true,
      data: reports,
      total: reports.length
    });
  } catch (error: any) {
    console.error('Get user reports error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// ==================== SAMPLE DATA INITIALIZATION ====================

// POST /api/reports/init-waste-bins - Initialize sample waste bins (for testing)
router.post('/init-waste-bins', async (req: Request, res) => {
  try {
    const sampleBins = [
      {
        name: "Kimihurura Public Bin",
        type: "general",
        location: "Kimihurura, Kigali",
        coordinates: { latitude: -1.9441, longitude: 30.0619 },
        address: "KG 5 Rd, Kimihurura",
        district: "Gasabo",
        sector: "Kimihurura",
        capacity: 1000,
        current_fill: 45,
        status: "active",
        operating_hours: "24/7",
        phone: "+250788123456",
        created_at: new Date()
      },
      {
        name: "Recycling Center - Kacyiru",
        type: "recycling",
        location: "Kacyiru, Kigali",
        coordinates: { latitude: -1.9472, longitude: 30.0897 },
        address: "KG 546 St, Kacyiru",
        district: "Gasabo",
        sector: "Kacyiru",
        capacity: 2000,
        current_fill: 30,
        status: "active",
        operating_hours: "8:00 AM - 6:00 PM",
        phone: "+250788789012",
        created_at: new Date()
      },
      {
        name: "Organic Waste Bin - Nyarutarama",
        type: "organic",
        location: "Nyarutarama, Kigali",
        coordinates: { latitude: -1.9381, longitude: 30.0780 },
        address: "KG 8 Ave, Nyarutarama",
        district: "Gasabo",
        sector: "Nyarutarama",
        capacity: 800,
        current_fill: 75,
        status: "active",
        operating_hours: "24/7",
        phone: "+250788345678",
        created_at: new Date()
      },
      {
        name: "Hazardous Waste Drop-off",
        type: "hazardous",
        location: "Gikondo, Kigali",
        coordinates: { latitude: -1.9603, longitude: 30.0700 },
        address: "Gikondo Industrial Area",
        district: "Kicukiro",
        sector: "Gikondo",
        capacity: 500,
        current_fill: 20,
        status: "active",
        operating_hours: "9:00 AM - 5:00 PM",
        phone: "+250788901234",
        created_at: new Date()
      }
    ];
    
    for (const bin of sampleBins) {
      await insertOne(WasteBin, bin);
    }
    
    res.json({
      success: true,
      message: 'Sample waste bins created successfully',
      count: sampleBins.length
    });
  } catch (error: any) {
    console.error('Init waste bins error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;