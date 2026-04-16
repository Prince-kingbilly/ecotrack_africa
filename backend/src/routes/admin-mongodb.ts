import { Router, Request } from 'express';
import { z } from 'zod';
import { 
  find, 
  findOne, 
  insertOne, 
  updateOne, 
  paginate,
  count 
} from '../db/mongodb-utils';
import { 
  User, 
  Report, 
  Tree, 
  Organization 
} from '../models';
import type { IUser } from '../models/User';
import { authMiddleware } from '../middleware/auth';

const router = Router();

interface AuthRequest extends Request {
  user?: IUser;
}

// Middleware to check admin role
const adminOnly = async (req: AuthRequest, res: any, next: any) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/admin/stats
router.get('/stats', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const totalUsers = await count(User);
    const totalReports = await count(Report);
    const totalTrees = await count(Tree);
    const totalOrgs = await count(Organization);

    res.json({
      users: totalUsers,
      reports: totalReports,
      trees: totalTrees,
      organizations: totalOrgs
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/users
router.get('/users', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const result = await paginate(User, {}, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: ['organization_id']
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/reports
router.get('/reports', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const type = req.query.type as string;
    
    const filter: any = {};
    if (status && status !== 'all' && status !== 'undefined') {
      filter.status = status;
    }
    if (type && type !== 'all' && type !== 'undefined') {
      filter.type = type;
    }
    
    const result = await paginate(Report, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: ['user_id', 'assigned_to']
    });

    // Transform data to match frontend expectations
    const transformedData = result.data.map((report: any) => ({
      id: report._id.toString(), // Convert ObjectId to string
      title: report.title,
      type: report.type,
      status: report.status,
      user_id: (report.user_id?._id || report.user_id).toString(), // Convert to string
      severity: report.severity,
      created_at: report.createdAt.toISOString(), // Convert Date to ISO string
      location: report.location,
      description: report.description,
      coordinates: report.coordinates,
      images: report.images,
      category: report.category,
      tags: report.tags,
      country: report.country
    }));

    res.json({
      data: transformedData,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    });
  } catch (error: any) {
    console.error('Admin reports error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/waste - Alias for waste reports
router.get('/waste', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    
    const filter: any = { type: 'waste' };
    if (status && status !== 'all' && status !== 'undefined') {
      filter.status = status;
    }
    
    const result = await paginate(Report, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: ['user_id', 'assigned_to']
    });

    // Transform data to match frontend expectations
    const transformedData = result.data.map((report: any) => ({
      id: report._id.toString(), // Convert ObjectId to string
      title: report.title,
      type: report.type,
      status: report.status,
      user_id: (report.user_id?._id || report.user_id).toString(), // Convert to string
      severity: report.severity,
      created_at: report.createdAt.toISOString(), // Convert Date to ISO string
      location: report.location,
      description: report.description,
      coordinates: report.coordinates,
      images: report.images,
      category: report.category,
      tags: report.tags,
      country: report.country
    }));

    res.json({
      data: transformedData,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages
    });
  } catch (error: any) {
    console.error('Admin waste reports error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/trees
router.get('/trees', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    
    const filter: any = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    const result = await paginate(Tree, filter, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: ['user_id', 'verified_by', 'organization_id']
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const userId = req.params.id;
    const { status } = z.object({
      status: z.enum(['active', 'suspended', 'banned'])
    }).parse(req.body);

    await updateOne(User, 
      { _id: userId }, 
      { status, updatedAt: new Date() }
    );

    res.json({ success: true, message: `User status updated to ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/reports/:id/status
router.patch('/reports/:id/status', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = req.params.id;
    const { status, notes } = z.object({
      status: z.enum(['Open', 'Investigating', 'Verified', 'Resolved']),
      notes: z.string().optional()
    }).parse(req.body);

    await updateOne(Report, 
      { _id: reportId }, 
      { 
        status, 
        status_notes: notes,
        updatedAt: new Date(),
        ...(status === 'Resolved' ? { resolved_at: new Date() } : {})
      }
    );

    res.json({ success: true, message: `Report status updated to ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/trees/:id/verify
router.patch('/trees/:id/verify', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const treeId = req.params.id;
    const { status, notes } = z.object({
      status: z.enum(['pending', 'verified', 'rejected']),
      notes: z.string().optional()
    }).parse(req.body);

    await updateOne(Tree, 
      { _id: treeId }, 
      { 
        status, 
        verification_notes: notes,
        verified_by: req.user!._id,
        verified_at: status === 'verified' ? new Date() : undefined,
        updatedAt: new Date()
      }
    );

    res.json({ success: true, message: `Tree ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
