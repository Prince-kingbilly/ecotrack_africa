import { Router, Request } from 'express';
import { z } from 'zod';
import { 
  find, 
  findOne, 
  insertOne, 
  updateOne, 
  updateMany, 
  deleteOne, 
  count, 
  paginate, 
  aggregate 
} from '../db/mongodb-utils';
import { 
  User, 
  Report, 
  Tree, 
  TreeGrowth, 
  Competition, 
  CompetitionEntry,
  PollutionReport,
  PollutionAlert,
  Reward,
  Badge,
  UserBadge,
  Notification,
  Country,
  Language 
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
    // Role is already in JWT token, set by authMiddleware
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: 'Authorization error' });
  }
};

// GET /api/admin/stats
router.get('/stats', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [totalReportsData] = await execute<any[]>('SELECT COUNT(*) as count FROM reports');
    const totalReports = totalReportsData[0]?.count || 0;

    const [openReportsData] = await execute<any[]>('SELECT COUNT(*) as count FROM reports WHERE status = ?', ['Open']);
    const openReports = openReportsData[0]?.count || 0;

    const [wasteReportsData] = await execute<any[]>('SELECT COUNT(*) as count FROM reports WHERE type = ?', ['waste']);
    const wasteReports = wasteReportsData[0]?.count || 0;

    const [usersCountData] = await execute<any[]>('SELECT COUNT(*) as count FROM users');
    const usersCount = usersCountData[0]?.count || 0;

    const [activeWasteData] = await execute<any[]>('SELECT COUNT(*) as count FROM reports WHERE type = ? AND status IN (?, ?)', ['waste', 'Open', 'Investigating']);
    const activeWaste = activeWasteData[0]?.count || 0;

    const [resolvedTodayData] = await execute<any[]>(
      "SELECT COUNT(*) as count FROM reports WHERE status = ? AND DATE(created_at) = DATE('now')",
      ['Resolved']
    );
    const resolvedToday = resolvedTodayData[0]?.count || 0;

    res.json({
      total_reports: totalReports,
      open_reports: openReports,
      waste_reports: wasteReports,
      active_waste_reports: activeWaste,
      users_count: usersCount,
      avg_response_time: '2.5 hrs',
      resolved_today: resolvedToday,
      active_users: usersCount,
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/reports?page=1&limit=10&status=Open
router.get('/reports', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const offset = (page - 1) * limit;
    let query = 'SELECT r.*, u.display_name FROM reports r LEFT JOIN users u ON r.user_id = u.id';
    let countQuery = 'SELECT COUNT(*) as count FROM reports';
    const params: any[] = [];

    if (status && status !== 'all') {
      query += ' WHERE r.status = ?';
      countQuery += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [reports] = await execute<any[]>(query, params);
    
    const countParams = status && status !== 'all' ? [status] : [];
    const [countResult] = await execute<any[]>(countQuery, countParams);
    const total = countResult[0]?.count || 0;

    res.json({
      data: reports || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error('Reports error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { status, severity } = z.object({
      status: z.enum(['Open', 'Investigating', 'Verified', 'Resolved']).optional(),
      severity: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
    }).parse(req.body);

    if (status) {
      await execute('UPDATE reports SET status = ? WHERE id = ?', [status, reportId]);
    }
    if (severity) {
      await execute('UPDATE reports SET severity = ? WHERE id = ?', [severity, reportId]);
    }

    res.json({ success: true, message: 'Report updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/admin/reports/:id
router.delete('/reports/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    await execute('DELETE FROM reports WHERE id = ?', [reportId]);
    res.json({ success: true, message: 'Report deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/waste?page=1&limit=10
router.get('/waste', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const offset = (page - 1) * limit;

    let query = `SELECT r.*, u.display_name FROM reports r LEFT JOIN users u ON r.user_id = u.id WHERE r.type = ?`;
    let countQuery = `SELECT COUNT(*) as count FROM reports WHERE type = ?`;
    const params: any[] = ['waste'];
    const countParams: any[] = ['waste'];

    if (status && status !== 'all') {
      query += ' AND r.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [wasteReports] = await execute<any[]>(query, params);
    const [countResult] = await execute<any[]>(countQuery, countParams);
    const total = countResult[0]?.count || 0;

    res.json({
      data: wasteReports || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/waste/:id/approve
router.post('/waste/:id/approve', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    await execute('UPDATE reports SET is_approved = TRUE, is_rejected = FALSE, status = ? WHERE id = ?', ['Verified', reportId]);
    res.json({ success: true, message: 'Waste report approved' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/waste/:id/reject
router.post('/waste/:id/reject', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    await execute('UPDATE reports SET is_rejected = TRUE, is_approved = FALSE, status = ? WHERE id = ?', ['Open', reportId]);
    res.json({ success: true, message: 'Waste report rejected' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/waste/:id/assign
router.post('/waste/:id/assign', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { authority_id } = z.object({ authority_id: z.number() }).parse(req.body);
    await execute('UPDATE reports SET assigned_to = ? WHERE id = ?', [authority_id, reportId]);
    res.json({ success: true, message: 'Waste report assigned to authority' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/collection-activities
router.post('/collection-activities', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { report_id, authority_id, notes, status, collection_date } = z.object({
      report_id: z.number(),
      authority_id: z.number(),
      notes: z.string().optional(),
      status: z.enum(['scheduled','in_progress','completed','cancelled']).optional(),
      collection_date: z.string().optional(),
    }).parse(req.body);
    await execute(
      'INSERT INTO garbage_collection_activities (report_id, authority_id, notes, status, collection_date) VALUES (?, ?, ?, ?, ?)',
      [report_id, authority_id, notes || null, status || 'scheduled', collection_date || new Date().toISOString()]
    );
    res.status(201).json({ success: true, message: 'Collection activity created' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
// GET /api/admin/collection-activities
router.get('/collection-activities', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [activities] = await execute<any[]>(
      `SELECT a.*, u.display_name as authority_name, r.title as report_title FROM garbage_collection_activities a
       LEFT JOIN users u ON a.authority_id = u.id
       LEFT JOIN reports r ON a.report_id = r.id
       ORDER BY a.collection_date DESC`
    );
    res.json({ data: activities });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/rewards
router.post('/rewards', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { user_id, points, reason } = z.object({
      user_id: z.number(),
      points: z.number(),
      reason: z.string().optional(),
    }).parse(req.body);
    const [result] = await execute<any>(
      'INSERT INTO rewards (user_id, points, reason) VALUES (?, ?, ?)',
      [user_id, points, reason || null]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/rewards
router.get('/rewards', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [rewards] = await execute<any[]>(
      `SELECT r.*, u.display_name as user_name FROM rewards r LEFT JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC`
    );
    res.json({ data: rewards });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/admin/rewards/:id
router.delete('/rewards/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const rewardId = parseInt(req.params.id);
    await execute('DELETE FROM rewards WHERE id = ?', [rewardId]);
    res.json({ success: true, message: 'Reward deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/rewards/:id
router.patch('/rewards/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const rewardId = parseInt(req.params.id);
    const { points, reason } = z.object({
      points: z.number().optional(),
      reason: z.string().optional(),
    }).parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];

    if (points !== undefined) {
      updates.push('points = ?');
      values.push(points);
    }
    if (reason !== undefined) {
      updates.push('reason = ?');
      values.push(reason);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(rewardId);
    await execute(`UPDATE rewards SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Reward updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
// ... then continue GET /api/admin/users?page=1&limit=20
router.get('/users', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const [users] = await execute<any[]>(
      `SELECT u.id, u.email, u.display_name, u.role, u.status, u.country, u.organization_id, u.created_at, u.updated_at, o.name as organization_name 
       FROM users u 
       LEFT JOIN organizations o ON u.organization_id = o.id 
       ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    const [countResult] = await execute<any[]>('SELECT COUNT(*) as count FROM users');
    const total = countResult[0]?.count || 0;

    res.json({
      data: users || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.id);
    const [users] = await execute<User[]>(
      `SELECT u.*, o.name as organization_name 
       FROM users u 
       LEFT JOIN organizations o ON u.organization_id = o.id 
       WHERE u.id = ?`,
      [userId]
    );
    
    if (!users || users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/users/:id
router.patch('/users/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { 
      role, 
      display_name, 
      status, 
      organization_id 
    } = z.object({
      role: z.enum(['user', 'admin', 'authority']).optional(),
      display_name: z.string().optional(),
      status: z.enum(['active', 'suspended', 'banned']).optional(),
      organization_id: z.number().optional(),
    }).parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];

    if (role) {
      updates.push('role = ?');
      values.push(role);
    }
    if (display_name) {
      updates.push('display_name = ?');
      values.push(display_name);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    if (organization_id !== undefined) {
      updates.push('organization_id = ?');
      values.push(organization_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    await execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'User updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.id);
    // Prevent deleting self
    if (userId === req.user!.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    await execute('DELETE FROM users WHERE id = ?', [userId]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/reports/export
router.get('/reports/export', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [reports] = await execute<any[]>(`
      SELECT 
        r.id, r.title, r.type, r.status, r.severity, r.location, r.country, r.created_at,
        u.email as user_email, u.display_name
      FROM reports r 
      LEFT JOIN users u ON r.user_id = u.id 
      ORDER BY r.created_at DESC
    `);

    // Create CSV content
    const csvHeaders = 'ID,Title,Type,Status,Severity,Location,Country,User Email,User Name,Created At\n';
    const csvRows = (reports || []).map((report: any) => 
      `${report.id},"${report.title}","${report.type}","${report.status}","${report.severity}","${report.location || ''}","${report.country || ''}","${report.user_email}","${report.display_name || ''}","${report.created_at}"`
    ).join('\n');
    
    const csvContent = csvHeaders + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="reports_export.csv"');
    res.send(csvContent);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============= ORGANIZATION ENDPOINTS =============

// GET /api/admin/organizations?page=1&limit=20
router.get('/organizations', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const [organizations] = await execute<any[]>(
      `SELECT * FROM organizations ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
    const [countResult] = await execute<any[]>('SELECT COUNT(*) as count FROM organizations');
    const total = countResult[0]?.count || 0;

    res.json({
      data: organizations || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/organizations/:id
router.get('/organizations/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const orgId = parseInt(req.params.id);
    const [orgs] = await execute<any[]>(
      `SELECT * FROM organizations WHERE id = ?`,
      [orgId]
    );
    
    if (!orgs || orgs.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }
    
    // Get members count
    const [members] = await execute<any[]>(
      `SELECT COUNT(*) as count FROM users WHERE organization_id = ?`,
      [orgId]
    );
    
    res.json({
      ...orgs[0],
      members_count: members[0]?.count || 0
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/organizations
router.post('/organizations', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const {
      name,
      organization_type,
      description,
      location,
      country,
      contact_email,
      contact_phone,
      status
    } = z.object({
      name: z.string().min(1),
      organization_type: z.enum(['school', 'ngo', 'group', 'other']),
      description: z.string().optional(),
      location: z.string().optional(),
      country: z.string().optional(),
      contact_email: z.string().email().optional(),
      contact_phone: z.string().optional(),
      status: z.enum(['active', 'inactive']).optional(),
    }).parse(req.body);

    const [result] = await execute<any>(
      `INSERT INTO organizations (name, organization_type, description, location, country, contact_email, contact_phone, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        organization_type,
        description || null,
        location || null,
        country || null,
        contact_email || null,
        contact_phone || null,
        status || 'active'
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Organization created',
      id: result.insertId
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/organizations/:id
router.patch('/organizations/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const orgId = parseInt(req.params.id);
    const {
      name,
      organization_type,
      description,
      location,
      country,
      contact_email,
      contact_phone,
      status
    } = z.object({
      name: z.string().optional(),
      organization_type: z.enum(['school', 'ngo', 'group', 'other']).optional(),
      description: z.string().optional(),
      location: z.string().optional(),
      country: z.string().optional(),
      contact_email: z.string().email().optional(),
      contact_phone: z.string().optional(),
      status: z.enum(['active', 'inactive']).optional(),
    }).parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (organization_type !== undefined) {
      updates.push('organization_type = ?');
      values.push(organization_type);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (location !== undefined) {
      updates.push('location = ?');
      values.push(location);
    }
    if (country !== undefined) {
      updates.push('country = ?');
      values.push(country);
    }
    if (contact_email !== undefined) {
      updates.push('contact_email = ?');
      values.push(contact_email);
    }
    if (contact_phone !== undefined) {
      updates.push('contact_phone = ?');
      values.push(contact_phone);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(orgId);

    await execute(`UPDATE organizations SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Organization updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/admin/organizations/:id
router.delete('/organizations/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const orgId = parseInt(req.params.id);
    
    // Check if organization has members
    const [members] = await execute<any[]>(
      `SELECT COUNT(*) as count FROM users WHERE organization_id = ?`,
      [orgId]
    );
    
    if (members[0]?.count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete organization with members. Please reassign members first.' 
      });
    }
    
    await execute(`DELETE FROM organizations WHERE id = ?`, [orgId]);
    res.json({ success: true, message: 'Organization deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/organizations/:id/members
router.get('/organizations/:id/members', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const orgId = parseInt(req.params.id);
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const [members] = await execute<any[]>(
      `SELECT id, email, display_name, role, status, created_at FROM users WHERE organization_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [orgId, limit, offset]
    );
    const [countResult] = await execute<any[]>(
      `SELECT COUNT(*) as count FROM users WHERE organization_id = ?`,
      [orgId]
    );
    const total = countResult[0]?.count || 0;

    res.json({
      data: members || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/authorities
router.get('/authorities', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [authorities] = await execute<any[]>(
      `SELECT id, email, display_name, role, status, organization_id, o.name as organization_name 
       FROM users u 
       LEFT JOIN organizations o ON u.organization_id = o.id 
       WHERE u.role = 'authority' AND u.status = 'active'
       ORDER BY u.display_name`
    );
    res.json({ data: authorities || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============= TREE MANAGEMENT ENDPOINTS =============

// GET /api/admin/trees?page=1&limit=10&status=all
router.get('/trees', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const offset = (page - 1) * limit;

    let query = `
      SELECT t.*, u.display_name as user_name, o.name as org_name,
             (SELECT COUNT(*) FROM tree_growth tg WHERE tg.tree_id = t.id) as growth_entries
      FROM trees t 
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN organizations o ON t.organization_id = o.id
    `;
    let countQuery = 'SELECT COUNT(*) as count FROM trees t';
    const params: any[] = [];

    if (status && status !== 'all') {
      query += ' WHERE t.status = ?';
      countQuery += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [trees] = await execute<any[]>(query, params);
    
    const countParams = status && status !== 'all' ? [status] : [];
    const [countResult] = await execute<any[]>(countQuery, countParams);
    const total = countResult[0]?.count || 0;

    res.json({
      data: trees || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/trees/:id/verify
router.patch('/trees/:id/verify', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const treeId = parseInt(req.params.id);
    const { status, notes } = z.object({
      status: z.enum(['pending', 'verified', 'rejected']),
      notes: z.string().optional(),
    }).parse(req.body);

    await execute('UPDATE trees SET status = ?, verification_notes = ?, verified_at = NOW() WHERE id = ?', 
      [status, notes || null, treeId]);

    res.json({ success: true, message: `Tree ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/trees/growth/:treeId
router.get('/trees/growth/:treeId', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const treeId = parseInt(req.params.treeId);
    const [growth] = await execute<any[]>(
      'SELECT tg.*, u.display_name as measured_by FROM tree_growth tg LEFT JOIN users u ON tg.measured_by = u.id WHERE tg.tree_id = ? ORDER BY tg.measured_at DESC',
      [treeId]
    );
    res.json({ data: growth || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/trees/growth
router.post('/trees/growth', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { tree_id, height_cm, diameter_cm, health_status, notes } = z.object({
      tree_id: z.number(),
      height_cm: z.number(),
      diameter_cm: z.number(),
      health_status: z.enum(['excellent', 'good', 'fair', 'poor']),
      notes: z.string().optional(),
    }).parse(req.body);

    const [result] = await execute<any>(
      'INSERT INTO tree_growth (tree_id, height_cm, diameter_cm, health_status, notes, measured_by) VALUES (?, ?, ?, ?, ?, ?)',
      [tree_id, height_cm, diameter_cm, health_status, notes || null, req.user!.id]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/competitions
router.get('/competitions', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [competitions] = await execute<any[]>(
      'SELECT * FROM competitions ORDER BY created_at DESC'
    );
    res.json({ data: competitions || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/competitions
router.post('/competitions', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { title, description, start_date, end_date, rules, prizes } = z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      start_date: z.string(),
      end_date: z.string(),
      rules: z.string().optional(),
      prizes: z.string().optional(),
    }).parse(req.body);

    const [result] = await execute<any>(
      'INSERT INTO competitions (title, description, start_date, end_date, rules, prizes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, start_date, end_date, rules || null, prizes || null, req.user!.id]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/leaderboard
router.get('/leaderboard', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [leaderboard] = await execute<any[]>(
      `SELECT 
        u.id, 
        u.display_name, 
        u.email, 
        COUNT(t.id) as trees_count, 
        SUM(t.estimated_co2_offset) as total_co2, 
        o.name as org_name,
        MAX(t.created_at) as last_planted_date
      FROM users u 
      LEFT JOIN trees t ON u.id = t.user_id AND t.status = 'verified'
      LEFT JOIN organizations o ON u.organization_id = o.id
      GROUP BY u.id
      ORDER BY trees_count DESC, total_co2 DESC
      LIMIT 50`
    );
    res.json({ data: leaderboard || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/environmental-impact
router.get('/environmental-impact', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [impact] = await execute<any[]>(
      `SELECT 
        COUNT(*) as total_trees,
        SUM(estimated_co2_offset) as total_co2_offset,
        COUNT(DISTINCT user_id) as unique_planters,
        COUNT(DISTINCT organization_id) as participating_orgs,
        AVG(estimated_co2_offset) as avg_co2_per_tree
      FROM trees 
      WHERE status = 'verified'`
    );

    const [speciesBreakdown] = await execute<any[]>(
      `SELECT 
        species, 
        COUNT(*) as count, 
        SUM(estimated_co2_offset) as co2_offset
      FROM trees 
      WHERE status = 'verified'
      GROUP BY species
      ORDER BY count DESC`
    );

    const [monthlyTrend] = await execute<any[]>(
      `SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as trees_planted,
        SUM(estimated_co2_offset) as co2_offset
      FROM trees 
      WHERE status = 'verified' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC`
    );

    res.json({
      summary: impact[0] || { total_trees: 0, total_co2_offset: 0, unique_planters: 0, participating_orgs: 0 },
      species_breakdown: speciesBreakdown || [],
      monthly_trend: monthlyTrend || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============= POLLUTION MANAGEMENT ENDPOINTS =============

// GET /api/admin/pollution-reports?page=1&limit=10&status=all&category=all
router.get('/pollution-reports', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const category = req.query.category as string;
    const offset = (page - 1) * limit;

    let query = `
      SELECT pr.*, u.display_name as reporter_name, u.email as reporter_email,
             o.name as assigned_org_name, a.display_name as assigned_authority_name
      FROM pollution_reports pr 
      LEFT JOIN users u ON pr.user_id = u.id
      LEFT JOIN organizations o ON pr.assigned_org_id = o.id
      LEFT JOIN users a ON pr.assigned_authority_id = a.id
    `;
    let countQuery = 'SELECT COUNT(*) as count FROM pollution_reports pr';
    const params: any[] = [];

    const conditions = [];
    if (status && status !== 'all') {
      conditions.push('pr.status = ?');
      params.push(status);
    }
    if (category && category !== 'all') {
      conditions.push('pr.category = ?');
      params.push(category);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
      countQuery += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY pr.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [reports] = await.execute<any[]>(query, params);
    
    const countParams = [];
    if (status && status !== 'all') countParams.push(status);
    if (category && category !== 'all') countParams.push(category);
    
    const [countResult] = await.execute<any[]>(countQuery, countParams);
    const total = countResult[0]?.count || 0;

    res.json({
      data: reports || [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/pollution-reports/:id/assign
router.patch('/pollution-reports/:id/assign', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { authority_id, organization_id, notes } = z.object({
      authority_id: z.number().optional(),
      organization_id: z.number().optional(),
      notes: z.string().optional(),
    }).parse(req.body);

    await execute(
      'UPDATE pollution_reports SET assigned_authority_id = ?, assigned_org_id = ?, assignment_notes = ?, assigned_at = NOW() WHERE id = ?',
      [authority_id || null, organization_id || null, notes || null, reportId]
    );

    res.json({ success: true, message: 'Case assigned successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/pollution-reports/:id/status
router.patch('/pollution-reports/:id/status', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { status, notes } = z.object({
      status: z.enum(['open', 'investigating', 'resolved', 'closed']),
      notes: z.string().optional(),
    }).parse(req.body);

    await execute(
      'UPDATE pollution_reports SET status = ?, status_notes = ?, updated_at = NOW() WHERE id = ?',
      [status, notes || null, reportId]
    );

    res.json({ success: true, message: `Status updated to ${status}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/pollution-categories
router.get('/pollution-categories', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [categories] = await.execute<any[]>(
      'SELECT DISTINCT category FROM pollution_reports ORDER BY category'
    );
    res.json({ data: categories.map(c => c.category) || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/pollution-analytics
router.get('/pollution-analytics', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [summary] = await.execute<any[]>(`
      SELECT 
        COUNT(*) as total_reports,
        COUNT(CASE WHEN status = 'open' THEN 1 END) as open_cases,
        COUNT(CASE WHEN status = 'investigating' THEN 1 END) as investigating_cases,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_cases,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_cases,
        AVG(CASE WHEN status = 'resolved' THEN DATEDIFF(resolved_at, created_at) END) as avg_resolution_days
      FROM pollution_reports
    `);

    const [categoryBreakdown] = await.execute<any[]>(`
      SELECT 
        category,
        COUNT(*) as count,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_count,
        ROUND(COUNT(CASE WHEN status = 'resolved' THEN 1 END) * 100.0 / COUNT(*), 2) as resolution_rate
      FROM pollution_reports 
      GROUP BY category
      ORDER BY count DESC
    `);

    const [monthlyTrend] = await.execute<any[]>(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as reports_count,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_count
      FROM pollution_reports 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);

    const [severityBreakdown] = await.execute<any[]>(`
      SELECT 
        severity_level,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM pollution_reports), 2) as percentage
      FROM pollution_reports 
      GROUP BY severity_level
      ORDER BY 
        CASE severity_level
          WHEN 'critical' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END
    `);

    res.json({
      summary: summary[0] || { total_reports: 0, open_cases: 0, investigating_cases: 0, resolved_cases: 0, closed_cases: 0 },
      category_breakdown: categoryBreakdown || [],
      monthly_trend: monthlyTrend || [],
      severity_breakdown: severityBreakdown || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/pollution-alerts
router.post('/pollution-alerts', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { title, message, severity, target_audience, affected_areas } = z.object({
      title: z.string().min(1),
      message: z.string().min(1),
      severity: z.enum(['low', 'medium', 'high', 'critical']),
      target_audience: z.enum(['all', 'nearby', 'specific']),
      affected_areas: z.array(z.string()).optional(),
    }).parse(req.body);

    const [result] = await execute<any>(
      'INSERT INTO pollution_alerts (title, message, severity, target_audience, affected_areas, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [title, message, severity, target_audience, affected_areas ? JSON.stringify(affected_areas) : null, req.user!.id]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/pollution-alerts
router.get('/pollution-alerts', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [alerts] = await.execute<any[]>(`
      SELECT pa.*, u.display_name as created_by_name
      FROM pollution_alerts pa
      LEFT JOIN users u ON pa.created_by = u.id
      ORDER BY pa.created_at DESC
      LIMIT 50
    `);
    res.json({ data: alerts || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============= MULTI-COUNTRY ADMINISTRATION ENDPOINTS =============

// GET /api/admin/countries
router.get('/countries', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [countries] = await execute<any[]>(`
      SELECT c.*, 
             (SELECT COUNT(*) FROM users u WHERE u.country_id = c.id) as user_count,
             (SELECT COUNT(*) FROM organizations o WHERE o.country_id = c.id) as org_count,
             (SELECT COUNT(*) FROM trees t WHERE t.country_id = c.id) as tree_count,
             (SELECT COUNT(*) FROM pollution_reports pr WHERE pr.country_id = c.id) as pollution_count
      FROM countries c 
      ORDER BY c.name
    `);
    res.json({ data: countries || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/countries
router.post('/countries', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { name, code, currency, timezone, default_language, is_active, config } = z.object({
      name: z.string().min(1),
      code: z.string().min(2).max(5),
      currency: z.string().min(1),
      timezone: z.string().min(1),
      default_language: z.string().min(1),
      is_active: z.boolean().default(true),
      config: z.object({
        features: z.object({
          waste_management: z.boolean().default(true),
          tree_planting: z.boolean().default(true),
          pollution_reporting: z.boolean().default(true),
        }).optional(),
        regulations: z.object({
          max_co2_per_tree: z.number().optional(),
          required_verification: z.boolean().default(true),
        }).optional(),
      }).optional(),
    }).parse(req.body);

    const [result] = await execute<any>(
      'INSERT INTO countries (name, code, currency, timezone, default_language, is_active, config) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, code, currency, timezone, default_language, is_active, config ? JSON.stringify(config) : null]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/admin/countries/:id
router.patch('/countries/:id', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const countryId = parseInt(req.params.id);
    const { name, code, currency, timezone, default_language, is_active, config } = z.object({
      name: z.string().min(1).optional(),
      code: z.string().min(2).max(5).optional(),
      currency: z.string().min(1).optional(),
      timezone: z.string().min(1).optional(),
      default_language: z.string().min(1).optional(),
      is_active: z.boolean().optional(),
      config: z.object({
        features: z.object({
          waste_management: z.boolean(),
          tree_planting: z.boolean(),
          pollution_reporting: z.boolean(),
        }).optional(),
        regulations: z.object({
          max_co2_per_tree: z.number().optional(),
          required_verification: z.boolean(),
        }).optional(),
      }).optional(),
    }).parse(req.body);

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (code !== undefined) {
      updates.push('code = ?');
      values.push(code);
    }
    if (currency !== undefined) {
      updates.push('currency = ?');
      values.push(currency);
    }
    if (timezone !== undefined) {
      updates.push('timezone = ?');
      values.push(timezone);
    }
    if (default_language !== undefined) {
      updates.push('default_language = ?');
      values.push(default_language);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active);
    }
    if (config !== undefined) {
      updates.push('config = ?');
      values.push(JSON.stringify(config));
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(countryId);

    await execute(`UPDATE countries SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ success: true, message: 'Country updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/languages
router.get('/languages', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [languages] = await execute<any[]>(`
      SELECT l.*, 
             (SELECT COUNT(*) FROM countries c WHERE c.default_language = l.code) as countries_count
      FROM languages l 
      ORDER BY l.name
    `);
    res.json({ data: languages || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/languages
router.post('/languages', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { name, code, is_active, is_default } = z.object({
      name: z.string().min(1),
      code: z.string().min(2).max(5),
      is_active: z.boolean().default(true),
      is_default: z.boolean().default(false),
    }).parse(req.body);

    const [result] = await execute<any>(
      'INSERT INTO languages (name, code, is_active, is_default) VALUES (?, ?, ?, ?)',
      [name, code, is_active, is_default]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/global-stats
router.get('/global-stats', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [globalStats] = await execute<any[]>(`
      SELECT 
        COUNT(DISTINCT c.id) as total_countries,
        COUNT(DISTINCT u.id) as total_users,
        COUNT(DISTINCT o.id) as total_organizations,
        COUNT(DISTINCT t.id) as total_trees,
        COUNT(DISTINCT pr.id) as total_pollution_reports,
        COUNT(DISTINCT w.id) as total_waste_reports,
        SUM(t.estimated_co2_offset) as total_co2_offset,
        COUNT(CASE WHEN t.status = 'verified' THEN 1 END) as verified_trees,
        COUNT(CASE WHEN pr.status = 'resolved' THEN 1 END) as resolved_pollution,
        COUNT(CASE WHEN w.status = 'resolved' THEN 1 END) as resolved_waste
      FROM countries c
      LEFT JOIN users u ON u.country_id = c.id
      LEFT JOIN organizations o ON o.country_id = c.id
      LEFT JOIN trees t ON t.country_id = c.id
      LEFT JOIN pollution_reports pr ON pr.country_id = c.id
      LEFT JOIN waste_reports w ON w.country_id = c.id
      WHERE c.is_active = true
    `);

    const [countryRankings] = await execute<any[]>(`
      SELECT 
        c.name as country_name,
        c.code as country_code,
        COUNT(DISTINCT u.id) as user_count,
        COUNT(DISTINCT t.id) as tree_count,
        COUNT(DISTINCT pr.id) as pollution_count,
        COUNT(DISTINCT w.id) as waste_count,
        SUM(t.estimated_co2_offset) as co2_offset,
        COUNT(CASE WHEN t.status = 'verified' THEN 1 END) as verified_trees,
        ROUND(
          (COUNT(CASE WHEN t.status = 'verified' THEN 1 END) * 100.0 / 
           NULLIF(COUNT(DISTINCT t.id), 0)
        , 2) as verification_rate
      FROM countries c
      LEFT JOIN users u ON u.country_id = c.id
      LEFT JOIN trees t ON t.country_id = c.id
      LEFT JOIN pollution_reports pr ON pr.country_id = c.id
      LEFT JOIN waste_reports w ON w.country_id = c.id
      WHERE c.is_active = true
      GROUP BY c.id, c.name, c.code
      ORDER BY tree_count DESC, co2_offset DESC
      LIMIT 20
    `);

    const [monthlyGlobalTrend] = await execute<any[]>(`
      SELECT 
        DATE_FORMAT(COALESCE(t.created_at, pr.created_at, w.created_at), '%Y-%m') as month,
        COUNT(DISTINCT t.id) as trees_planted,
        COUNT(DISTINCT pr.id) as pollution_reports,
        COUNT(DISTINCT w.id) as waste_reports,
        SUM(COALESCE(t.estimated_co2_offset, 0)) as co2_offset
      FROM countries c
      LEFT JOIN trees t ON t.country_id = c.id
      LEFT JOIN pollution_reports pr ON pr.country_id = c.id
      LEFT JOIN waste_reports w ON w.country_id = c.id
      WHERE c.is_active = true 
        AND (t.created_at IS NOT NULL OR pr.created_at IS NOT NULL OR w.created_at IS NOT NULL)
        AND COALESCE(t.created_at, pr.created_at, w.created_at) >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(COALESCE(t.created_at, pr.created_at, w.created_at), '%Y-%m')
      ORDER BY month DESC
    `);

    res.json({
      summary: globalStats[0] || { 
        total_countries: 0, total_users: 0, total_organizations: 0, 
        total_trees: 0, total_pollution_reports: 0, total_waste_reports: 0,
        total_co2_offset: 0, verified_trees: 0, resolved_pollution: 0, resolved_waste: 0
      },
      country_rankings: countryRankings || [],
      monthly_trend: monthlyGlobalTrend || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/country/:id/config
router.get('/country/:id/config', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const countryId = parseInt(req.params.id);
    const [country] = await execute<any[]>(
      'SELECT * FROM countries WHERE id = ?',
      [countryId]
    );
    
    if (!country[0]) {
      return res.status(404).json({ error: 'Country not found' });
    }

    const [countryStats] = await execute<any[]>(`
      SELECT 
        COUNT(DISTINCT u.id) as user_count,
        COUNT(DISTINCT o.id) as organization_count,
        COUNT(DISTINCT t.id) as tree_count,
        COUNT(DISTINCT pr.id) as pollution_count,
        COUNT(DISTINCT w.id) as waste_count,
        SUM(t.estimated_co2_offset) as co2_offset,
        COUNT(CASE WHEN t.status = 'verified' THEN 1 END) as verified_trees,
        COUNT(CASE WHEN pr.status = 'resolved' THEN 1 END) as resolved_pollution,
        COUNT(CASE WHEN w.status = 'resolved' THEN 1 END) as resolved_waste
      FROM users u
      LEFT JOIN organizations o ON o.country_id = ?
      LEFT JOIN trees t ON t.country_id = ?
      LEFT JOIN pollution_reports pr ON pr.country_id = ?
      LEFT JOIN waste_reports w ON w.country_id = ?
      WHERE u.country_id = ? OR o.country_id = ? OR t.country_id = ? OR pr.country_id = ? OR w.country_id = ?
    `, [countryId, countryId, countryId, countryId, countryId, countryId, countryId, countryId]);

    res.json({
      country: country[0],
      stats: countryStats[0] || { 
        user_count: 0, organization_count: 0, tree_count: 0, 
        pollution_count: 0, waste_count: 0, co2_offset: 0,
        verified_trees: 0, resolved_pollution: 0, resolved_waste: 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============= ANALYTICS & REPORTING ENDPOINTS =============

// GET /api/admin/analytics/system-reports
router.get('/analytics/system-reports', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const startDate = req.query.start_date as string;
    const endDate = req.query.end_date as string;
    const countryId = req.query.country_id as string;

    let dateFilter = '';
    let countryFilter = '';
    const params: any[] = [];

    if (startDate && endDate) {
      dateFilter = 'AND DATE(r.created_at) BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    if (countryId && countryId !== 'all') {
      countryFilter = 'AND r.country_id = ?';
      params.push(countryId);
    }

    const [reports] = await.execute<any[]>(`
      SELECT 
        DATE(r.created_at) as report_date,
        COUNT(*) as total_reports,
        COUNT(CASE WHEN r.type = 'pollution' THEN 1 END) as pollution_reports,
        COUNT(CASE WHEN r.type = 'waste' THEN 1 END) as waste_reports,
        COUNT(CASE WHEN r.type = 'tree' THEN 1 END) as tree_reports,
        COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_reports,
        COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as resolved_reports,
        AVG(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as avg_resolution_time,
        COUNT(DISTINCT r.user_id) as unique_reporters
      FROM reports r
      WHERE 1=1 ${dateFilter} ${countryFilter}
      GROUP BY DATE(r.created_at)
      ORDER BY report_date DESC
      LIMIT 90
    `, params);

    res.json({ data: reports || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/analytics/hotspots
router.get('/analytics/hotspots', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const timeFrame = req.query.timeframe as string || '30'; // days
    const countryId = req.query.country_id as string;

    let countryFilter = '';
    const params: any[] = [timeFrame];

    if (countryId && countryId !== 'all') {
      countryFilter = 'AND r.country_id = ?';
      params.push(countryId);
    }

    // Pollution hotspots
    const [pollutionHotspots] = await.execute<any[]>(`
      SELECT 
        r.location,
        r.latitude,
        r.longitude,
        COUNT(*) as pollution_count,
        COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_count,
        AVG(CASE WHEN r.severity = 'Critical' THEN 1 WHEN r.severity = 'High' THEN 0.75 WHEN r.severity = 'Medium' THEN 0.5 ELSE 0.25 END) as severity_score,
        c.name as country_name
      FROM reports r
      LEFT JOIN countries c ON r.country_id = c.id
      WHERE r.type = 'pollution' 
        AND r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        AND r.latitude IS NOT NULL 
        AND r.longitude IS NOT NULL
        ${countryFilter}
      GROUP BY r.location, r.latitude, r.longitude, c.name
      HAVING pollution_count >= 3
      ORDER BY pollution_count DESC, critical_count DESC
      LIMIT 20
    `, params);

    // Waste hotspots
    const [wasteHotspots] = await.execute<any[]>(`
      SELECT 
        r.location,
        r.latitude,
        r.longitude,
        COUNT(*) as waste_count,
        COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_count,
        AVG(CASE WHEN r.severity = 'Critical' THEN 1 WHEN r.severity = 'High' THEN 0.75 WHEN r.severity = 'Medium' THEN 0.5 ELSE 0.25 END) as severity_score,
        c.name as country_name
      FROM reports r
      LEFT JOIN countries c ON r.country_id = c.id
      WHERE r.type = 'waste' 
        AND r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        AND r.latitude IS NOT NULL 
        AND r.longitude IS NOT NULL
        ${countryFilter}
      GROUP BY r.location, r.latitude, r.longitude, c.name
      HAVING waste_count >= 3
      ORDER BY waste_count DESC, critical_count DESC
      LIMIT 20
    `, params);

    // Tree planting hotspots (high activity areas)
    const [treeHotspots] = await.execute<any[]>(`
      SELECT 
        t.location,
        t.latitude,
        t.longitude,
        COUNT(*) as tree_count,
        AVG(t.estimated_co2_offset) as avg_co2_offset,
        SUM(t.estimated_co2_offset) as total_co2_offset,
        c.name as country_name
      FROM trees t
      LEFT JOIN countries c ON t.country_id = c.id
      WHERE t.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        AND t.latitude IS NOT NULL 
        AND t.longitude IS NOT NULL
        ${countryFilter}
      GROUP BY t.location, t.latitude, t.longitude, c.name
      HAVING tree_count >= 5
      ORDER BY tree_count DESC, total_co2_offset DESC
      LIMIT 20
    `, params);

    res.json({
      pollution_hotspots: pollutionHotspots || [],
      waste_hotspots: wasteHotspots || [],
      tree_hotspots: treeHotspots || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/analytics/performance
router.get('/analytics/performance', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const timeFrame = req.query.timeframe as string || '30'; // days
    const countryId = req.query.country_id as string;

    let countryFilter = '';
    const params: any[] = [timeFrame];

    if (countryId && countryId !== 'all') {
      countryFilter = 'AND r.country_id = ?';
      params.push(countryId);
    }

    // Response time metrics
    const [responseMetrics] = await.execute<any[]>(`
      SELECT 
        AVG(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as avg_resolution_days,
        MIN(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as min_resolution_days,
        MAX(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as max_resolution_days,
        COUNT(CASE WHEN r.status = 'Resolved' AND DATEDIFF(r.updated_at, r.created_at) <= 1 THEN 1 END) as resolved_within_1_day,
        COUNT(CASE WHEN r.status = 'Resolved' AND DATEDIFF(r.updated_at, r.created_at) <= 3 THEN 1 END) as resolved_within_3_days,
        COUNT(CASE WHEN r.status = 'Resolved' AND DATEDIFF(r.updated_at, r.created_at) <= 7 THEN 1 END) as resolved_within_7_days,
        COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as total_resolved
      FROM reports r
      WHERE r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        ${countryFilter}
    `, params);

    // Resolution rate by type
    const [resolutionByType] = await.execute<any[]>(`
      SELECT 
        r.type,
        COUNT(*) as total_reports,
        COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as resolved_reports,
        ROUND(COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) * 100.0 / COUNT(*), 2) as resolution_rate,
        AVG(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as avg_resolution_time
      FROM reports r
      WHERE r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        ${countryFilter}
      GROUP BY r.type
      ORDER BY resolution_rate DESC
    `, params);

    // Performance by country
    const [performanceByCountry] = await.execute<any[]>(`
      SELECT 
        c.name as country_name,
        c.code as country_code,
        COUNT(r.id) as total_reports,
        COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as resolved_reports,
        ROUND(COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) * 100.0 / COUNT(r.id), 2) as resolution_rate,
        AVG(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as avg_resolution_time,
        COUNT(DISTINCT r.user_id) as unique_reporters
      FROM reports r
      LEFT JOIN countries c ON r.country_id = c.id
      WHERE r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        ${countryFilter}
      GROUP BY c.id, c.name, c.code
      ORDER BY total_reports DESC, resolution_rate DESC
    `, params);

    res.json({
      response_metrics: responseMetrics[0] || {
        avg_resolution_days: 0,
        min_resolution_days: 0,
        max_resolution_days: 0,
        resolved_within_1_day: 0,
        resolved_within_3_days: 0,
        resolved_within_7_days: 0,
        total_resolved: 0
      },
      resolution_by_type: resolutionByType || [],
      performance_by_country: performanceByCountry || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/analytics/generate-report
router.post('/analytics/generate-report', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const { report_type, start_date, end_date, country_id, format, filters } = z.object({
      report_type: z.enum(['summary', 'detailed', 'hotspots', 'performance', 'engagement']),
      start_date: z.string(),
      end_date: z.string(),
      country_id: z.string().optional(),
      format: z.enum(['json', 'csv', 'pdf']).default('json'),
      filters: z.object({
        report_types: z.array(z.string()).optional(),
        severity_levels: z.array(z.string()).optional(),
        include_charts: z.boolean().default(false),
      }).optional(),
    }).parse(req.body);

    let query = '';
    let queryParams: any[] = [start_date, end_date];
    let fileName = `report_${report_type}_${start_date}_to_${end_date}`;

    if (country_id && country_id !== 'all') {
      queryParams.push(country_id);
      fileName += `_country_${country_id}`;
    }

    switch (report_type) {
      case 'summary':
        query = `
          SELECT 
            DATE(r.created_at) as date,
            COUNT(*) as total_reports,
            COUNT(CASE WHEN r.type = 'pollution' THEN 1 END) as pollution_reports,
            COUNT(CASE WHEN r.type = 'waste' THEN 1 END) as waste_reports,
            COUNT(CASE WHEN r.type = 'tree' THEN 1 END) as tree_reports,
            COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_reports,
            COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as resolved_reports
          FROM reports r
          WHERE DATE(r.created_at) BETWEEN ? AND ?
          ${country_id && country_id !== 'all' ? 'AND r.country_id = ?' : ''}
          GROUP BY DATE(r.created_at)
          ORDER BY date DESC
        `;
        break;

      case 'detailed':
        query = `
          SELECT 
            r.id,
            r.title,
            r.type,
            r.severity,
            r.status,
            r.description,
            r.location,
            r.created_at,
            r.updated_at,
            u.display_name as reporter_name,
            c.name as country_name,
            DATEDIFF(r.updated_at, r.created_at) as resolution_days
          FROM reports r
          LEFT JOIN users u ON r.user_id = u.id
          LEFT JOIN countries c ON r.country_id = c.id
          WHERE DATE(r.created_at) BETWEEN ? AND ?
          ${country_id && country_id !== 'all' ? 'AND r.country_id = ?' : ''}
          ORDER BY r.created_at DESC
        `;
        break;

      case 'hotspots':
        query = `
          SELECT 
            r.location,
            r.latitude,
            r.longitude,
            r.type,
            COUNT(*) as report_count,
            COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_count,
            c.name as country_name
          FROM reports r
          LEFT JOIN countries c ON r.country_id = c.id
          WHERE DATE(r.created_at) BETWEEN ? AND ?
            AND r.latitude IS NOT NULL 
            AND r.longitude IS NOT NULL
          ${country_id && country_id !== 'all' ? 'AND r.country_id = ?' : ''}
          GROUP BY r.location, r.latitude, r.longitude, r.type, c.name
          HAVING report_count >= 2
          ORDER BY report_count DESC
        `;
        break;

      case 'performance':
        query = `
          SELECT 
            DATE(r.created_at) as date,
            COUNT(*) as reports_created,
            COUNT(CASE WHEN r.status = 'Resolved' THEN 1 END) as reports_resolved,
            AVG(CASE WHEN r.status = 'Resolved' THEN DATEDIFF(r.updated_at, r.created_at) END) as avg_resolution_time,
            COUNT(DISTINCT r.user_id) as unique_reporters
          FROM reports r
          WHERE DATE(r.created_at) BETWEEN ? AND ?
          ${country_id && country_id !== 'all' ? 'AND r.country_id = ?' : ''}
          GROUP BY DATE(r.created_at)
          ORDER BY date DESC
        `;
        break;

      case 'engagement':
        query = `
          SELECT 
            u.id,
            u.display_name,
            u.email,
            COUNT(r.id) as reports_submitted,
            COUNT(CASE WHEN r.type = 'pollution' THEN 1 END) as pollution_reports,
            COUNT(CASE WHEN r.type = 'waste' THEN 1 END) as waste_reports,
            COUNT(CASE WHEN r.type = 'tree' THEN 1 END) as tree_reports,
            MIN(r.created_at) as first_report_date,
            MAX(r.created_at) as last_report_date,
            c.name as country_name
          FROM users u
          LEFT JOIN reports r ON u.id = r.user_id
          LEFT JOIN countries c ON u.country_id = c.id
          WHERE r.created_at IS NOT NULL
            AND DATE(r.created_at) BETWEEN ? AND ?
            ${country_id && country_id !== 'all' ? 'AND u.country_id = ?' : ''}
          GROUP BY u.id, u.display_name, u.email, c.name
          HAVING reports_submitted > 0
          ORDER BY reports_submitted DESC
        `;
        break;
    }

    const [reportData] = await execute<any[]>(query, queryParams);

    // Store report generation record
    const [result] = await execute<any>(
      'INSERT INTO analytics_reports (type, start_date, end_date, country_id, format, filters, created_by, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [report_type, start_date, end_date, country_id || null, format, filters ? JSON.stringify(filters) : null, req.user!.id, JSON.stringify(reportData)]
    );

    if (format === 'csv') {
      // Generate CSV (simplified for demo)
      const csvData = reportData.map((row: any) => Object.values(row).join(',')).join('\n');
      const headers = Object.keys(reportData[0] || {}).join(',');
      const csv = headers + '\n' + csvData;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.csv"`);
      return res.send(csv);
    }

    res.json({
      success: true,
      report_id: result.insertId,
      data: reportData || [],
      metadata: {
        report_type,
        generated_at: new Date().toISOString(),
        record_count: reportData.length,
        filters: filters || {}
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/analytics/user-engagement
router.get('/analytics/user-engagement', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const timeFrame = req.query.timeframe as string || '30'; // days
    const countryId = req.query.country_id as string;

    let countryFilter = '';
    const params: any[] = [timeFrame];

    if (countryId && countryId !== 'all') {
      countryFilter = 'AND u.country_id = ?';
      params.push(countryId);
    }

    // User engagement metrics
    const [engagementMetrics] = await.execute<any[]>(`
      SELECT 
        COUNT(DISTINCT u.id) as total_active_users,
        COUNT(DISTINCT CASE WHEN r.id IS NOT NULL THEN u.id END) as users_with_reports,
        COUNT(DISTINCT CASE WHEN t.id IS NOT NULL THEN u.id END) as users_with_trees,
        COUNT(r.id) as total_reports,
        COUNT(t.id) as total_trees,
        AVG(CASE WHEN r.id IS NOT NULL THEN (SELECT COUNT(*) FROM reports r2 WHERE r2.user_id = u.id) END) as avg_reports_per_user,
        AVG(CASE WHEN t.id IS NOT NULL THEN (SELECT COUNT(*) FROM trees t2 WHERE t2.user_id = u.id) END) as avg_trees_per_user
      FROM users u
      LEFT JOIN reports r ON u.id = r.user_id AND r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      LEFT JOIN trees t ON u.id = t.user_id AND t.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      WHERE u.created_at <= NOW()
        ${countryFilter}
    `, [timeFrame, timeFrame, ...(countryId && countryId !== 'all' ? [countryId] : [])]);

    // Top contributors
    const [topContributors] = await.execute<any[]>(`
      SELECT 
        u.id,
        u.display_name,
        u.email,
        COUNT(r.id) as reports_count,
        COUNT(t.id) as trees_count,
        COUNT(CASE WHEN r.severity = 'Critical' THEN 1 END) as critical_reports,
        SUM(t.estimated_co2_offset) as total_co2_offset,
        c.name as country_name,
        u.created_at as user_since
      FROM users u
      LEFT JOIN reports r ON u.id = r.user_id AND r.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      LEFT JOIN trees t ON u.id = t.user_id AND t.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      LEFT JOIN countries c ON u.country_id = c.id
      WHERE u.created_at <= NOW()
        ${countryFilter}
      GROUP BY u.id, u.display_name, u.email, c.name, u.created_at
      HAVING reports_count > 0 OR trees_count > 0
      ORDER BY (reports_count + trees_count) DESC
      LIMIT 20
    `, [timeFrame, timeFrame, ...(countryId && countryId !== 'all' ? [countryId] : [])]);

    // Engagement trends
    const [engagementTrends] = await.execute<any[]>(`
      SELECT 
        DATE(u.created_at) as date,
        COUNT(*) as new_users,
        COUNT(DISTINCT r.user_id) as active_reporters,
        COUNT(r.id) as reports_submitted,
        COUNT(t.id) as trees_planted
      FROM users u
      LEFT JOIN reports r ON u.id = r.user_id AND DATE(r.created_at) = DATE(u.created_at)
      LEFT JOIN trees t ON u.id = t.user_id AND DATE(t.created_at) = DATE(u.created_at)
      WHERE u.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        ${countryFilter}
      GROUP BY DATE(u.created_at)
      ORDER BY date DESC
      LIMIT 90
    `, params);

    res.json({
      engagement_metrics: engagementMetrics[0] || {
        total_active_users: 0,
        users_with_reports: 0,
        users_with_trees: 0,
        total_reports: 0,
        total_trees: 0,
        avg_reports_per_user: 0,
        avg_trees_per_user: 0
      },
      top_contributors: topContributors || [],
      engagement_trends: engagementTrends || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/analytics/reports-history
router.get('/analytics/reports-history', authMiddleware, adminOnly, async (req: AuthRequest, res) => {
  try {
    const [reportsHistory] = await.execute<any[]>(`
      SELECT ar.*, u.display_name as created_by_name
      FROM analytics_reports ar
      LEFT JOIN users u ON ar.created_by = u.id
      ORDER BY ar.created_at DESC
      LIMIT 50
    `);
    res.json({ data: reportsHistory || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AI & System Monitoring Routes

// Get AI classifications
router.get('/ai/classifications', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { limit = 50, offset = 0, status, category, date_from, date_to } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    
    if (status && status !== 'all') {
      whereClause += ' AND ac.status = ?';
      params.push(status);
    }
    
    if (category && category !== 'all') {
      whereClause += ' AND ac.category = ?';
      params.push(category);
    }
    
    if (date_from) {
      whereClause += ' AND ac.created_at >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      whereClause += ' AND ac.created_at <= ?';
      params.push(date_to);
    }
    
    // Get AI classifications with report details
    const [classifications] = await db.execute(`
      SELECT 
        ac.id,
        ac.report_id,
        ac.category,
        ac.confidence_score,
        ac.severity_prediction,
        ac.status,
        ac.ai_reasoning,
        ac.created_at,
        ac.validated_by,
        ac.validation_notes,
        ac.validated_at,
        r.title,
        r.description,
        r.location,
        r.type as report_type,
        r.severity as actual_severity,
        u.display_name as reporter_name,
        val.display_name as validator_name
      FROM ai_classifications ac
      LEFT JOIN reports r ON ac.report_id = r.id
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN users val ON ac.validated_by = val.id
      ${whereClause}
      ORDER BY ac.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit as string), parseInt(offset as string)]);
    
    // Get total count
    const [countResult] = await db.execute(`
      SELECT COUNT(*) as total FROM ai_classifications ac ${whereClause}
    `, params);
    
    res.json({
      data: classifications || [],
      total: countResult[0]?.total || 0,
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: countResult[0]?.total || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Validate or override AI decision
router.post('/ai/classifications/:id/validate', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, validation_notes, override_category, override_severity } = req.body;
    const validatorId = req.user.id;
    
    // Update classification with validation
    await db.execute(`
      UPDATE ai_classifications 
      SET 
        status = ?,
        validated_by = ?,
        validated_at = NOW(),
        validation_notes = ?,
        override_category = ?,
        override_severity = ?
      WHERE id = ?
    `, [status, validatorId, validation_notes, override_category, override_severity, id]);
    
    // If overridden, update the original report
    if (override_category || override_severity) {
      const updateFields = [];
      const updateValues = [];
      
      if (override_category) {
        updateFields.push('type = ?');
        updateValues.push(override_category);
      }
      
      if (override_severity) {
        updateFields.push('severity = ?');
        updateValues.push(override_severity);
      }
      
      if (updateFields.length > 0) {
        updateValues.push(id);
        await db.execute(`
          UPDATE reports 
          SET ${updateFields.join(', ')}
          WHERE id = (SELECT report_id FROM ai_classifications WHERE id = ?)
        `, updateValues);
      }
    }
    
    res.json({ message: 'AI classification validated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get predictive insights
router.get('/ai/insights', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { timeframe = '30' } = req.query; // days
    
    // Get trend predictions
    const [trendPredictions] = await db.execute(`
      SELECT 
        DATE(created_at) as date,
        type,
        COUNT(*) as count,
        AVG(CASE WHEN severity = 'Critical' THEN 4 
                 WHEN severity = 'High' THEN 3 
                 WHEN severity = 'Medium' THEN 2 
                 ELSE 1 END) as avg_severity_score
      FROM reports 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(created_at), type
      ORDER BY date DESC
    `, [parseInt(timeframe as string)]);
    
    // Get hotspot predictions
    const [hotspotPredictions] = await db.execute(`
      SELECT 
        location,
        COUNT(*) as report_count,
        AVG(CASE WHEN severity = 'Critical' THEN 4 
                 WHEN severity = 'High' THEN 3 
                 WHEN severity = 'Medium' THEN 2 
                 ELSE 1 END) as risk_score,
        GROUP_CONCAT(DISTINCT type) as report_types
      FROM reports 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        AND location IS NOT NULL
        AND location != ''
      GROUP BY location
      HAVING report_count >= 3
      ORDER BY risk_score DESC, report_count DESC
      LIMIT 20
    `, [parseInt(timeframe as string)]);
    
    // Get seasonal patterns
    const [seasonalPatterns] = await db.execute(`
      SELECT 
        DAYOFWEEK(created_at) as day_of_week,
        HOUR(created_at) as hour,
        type,
        COUNT(*) as count
      FROM reports 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)
      GROUP BY DAYOFWEEK(created_at), HOUR(created_at), type
      ORDER BY count DESC
      LIMIT 50
    `);
    
    // Get AI performance metrics
    const [aiPerformance] = await db.execute(`
      SELECT 
        category,
        COUNT(*) as total_classifications,
        SUM(CASE WHEN status = 'validated_correct' THEN 1 ELSE 0 END) as correct_validations,
        SUM(CASE WHEN status = 'validated_override' THEN 1 ELSE 0 END) as overrides,
        AVG(confidence_score) as avg_confidence,
        AVG(CASE WHEN severity_prediction = severity THEN 1 ELSE 0 END) * 100 as severity_accuracy
      FROM ai_classifications ac
      LEFT JOIN reports r ON ac.report_id = r.id
      WHERE ac.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY category
    `, [parseInt(timeframe as string)]);
    
    res.json({
      trendPredictions: trendPredictions || [],
      hotspotPredictions: hotspotPredictions || [],
      seasonalPatterns: seasonalPatterns || [],
      aiPerformance: aiPerformance || [],
      insights: {
        totalReports: trendPredictions.reduce((sum, item) => sum + item.count, 0),
        highRiskAreas: hotspotPredictions.filter(area => area.risk_score > 2.5).length,
        peakHours: seasonalPatterns.reduce((acc, item) => {
          acc[item.hour] = (acc[item.hour] || 0) + item.count;
          return acc;
        }, {}),
        aiAccuracy: aiPerformance.length > 0 
          ? aiPerformance.reduce((sum, item) => sum + item.severity_accuracy, 0) / aiPerformance.length 
          : 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get automation settings
router.get('/ai/automation-settings', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [settings] = await db.execute(`
      SELECT 
        id,
        setting_key,
        setting_value,
        description,
        category,
        is_active,
        updated_by,
        updated_at
      FROM automation_settings
      ORDER BY category, setting_key
    `);
    
    res.json({ data: settings || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update automation settings
router.put('/ai/automation-settings/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { setting_value, is_active } = req.body;
    const updatedBy = req.user.id;
    
    await db.execute(`
      UPDATE automation_settings 
      SET 
        setting_value = ?,
        is_active = ?,
        updated_by = ?,
        updated_at = NOW()
      WHERE id = ?
    `, [setting_value, is_active, updatedBy, id]);
    
    res.json({ message: 'Automation setting updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get AI system health
router.get('/ai/system-health', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    // Get AI processing stats
    const [processingStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_processed,
        SUM(CASE WHEN status = 'validated_correct' THEN 1 ELSE 0 END) as correct_predictions,
        SUM(CASE WHEN status = 'validated_override' THEN 1 ELSE 0 END) as overridden_predictions,
        SUM(CASE WHEN status = 'pending_validation' THEN 1 ELSE 0 END) as pending_validation,
        AVG(confidence_score) as avg_confidence,
        MAX(created_at) as last_processed
      FROM ai_classifications
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `);
    
    // Get error rates
    const [errorRates] = await db.execute(`
      SELECT 
        error_type,
        COUNT(*) as error_count,
        AVG(error_confidence) as avg_error_confidence
      FROM ai_errors
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
      GROUP BY error_type
      ORDER BY error_count DESC
    `);
    
    // Get model performance
    const [modelPerformance] = await db.execute(`
      SELECT 
        model_name,
        model_version,
        accuracy_score,
        precision_score,
        recall_score,
        f1_score,
        last_trained,
        training_data_size
      FROM ai_models
      WHERE is_active = 1
      ORDER BY last_trained DESC
    `);
    
    res.json({
      processingStats: processingStats[0] || {},
      errorRates: errorRates || [],
      modelPerformance: modelPerformance || [],
      systemHealth: {
        status: processingStats[0]?.total_processed > 0 ? 'healthy' : 'warning',
        accuracy: processingStats[0]?.correct_predictions && processingStats[0]?.total_processed 
          ? (processingStats[0].correct_predictions / processingStats[0].total_processed * 100).toFixed(2) 
          : 0,
        errorRate: errorRates.reduce((sum, item) => sum + item.error_count, 0),
        lastProcessed: processingStats[0]?.last_processed
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Notifications & Communication Routes

// Get notifications
router.get('/notifications', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { limit = 50, offset = 0, type, status, date_from, date_to } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    
    if (type && type !== 'all') {
      whereClause += ' AND n.type = ?';
      params.push(type);
    }
    
    if (status && status !== 'all') {
      whereClause += ' AND n.status = ?';
      params.push(status);
    }
    
    if (date_from) {
      whereClause += ' AND n.created_at >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      whereClause += ' AND n.created_at <= ?';
      params.push(date_to);
    }
    
    // Get notifications with sender and recipient details
    const [notifications] = await db.execute(`
      SELECT 
        n.id,
        n.title,
        n.message,
        n.type,
        n.priority,
        n.status,
        n.target_audience,
        n.sent_count,
        n.open_count,
        n.created_at,
        n.scheduled_at,
        n.sent_at,
        n.created_by,
        sender.display_name as sender_name,
        sender.email as sender_email
      FROM notifications n
      LEFT JOIN users sender ON n.created_by = sender.id
      ${whereClause}
      ORDER BY n.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit as string), parseInt(offset as string)]);
    
    // Get total count
    const [countResult] = await db.execute(`
      SELECT COUNT(*) as total FROM notifications n ${whereClause}
    `, params);
    
    res.json({
      data: notifications || [],
      total: countResult[0]?.total || 0,
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: countResult[0]?.total || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Send notification
router.post('/notifications/send', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { title, message, type, priority, target_audience, scheduled_at, recipients } = req.body;
    const createdBy = req.user.id;
    
    // Create notification
    const [result] = await db.execute(`
      INSERT INTO notifications (
        title, message, type, priority, target_audience, 
        scheduled_at, created_by, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [title, message, type, priority, target_audience, scheduled_at, createdBy, 
        scheduled_at ? 'scheduled' : 'draft']);
    
    const notificationId = result.insertId;
    
    // If immediate send, process recipients
    if (!scheduled_at) {
      let recipientList = [];
      
      if (target_audience === 'all_users') {
        const [allUsers] = await db.execute('SELECT id, email, display_name FROM users WHERE is_active = 1');
        recipientList = allUsers;
      } else if (target_audience === 'authorities') {
        const [authorities] = await db.execute(`
          SELECT u.id, u.email, u.display_name 
          FROM users u 
          JOIN user_roles ur ON u.id = ur.user_id 
          WHERE ur.role = 'authority' AND u.is_active = 1
        `);
        recipientList = authorities;
      } else if (target_audience === 'specific' && recipients) {
        recipientList = recipients;
      }
      
      // Create notification deliveries
      for (const recipient of recipientList) {
        await db.execute(`
          INSERT INTO notification_deliveries (notification_id, user_id, email, status)
          VALUES (?, ?, ?, 'pending')
        `, [notificationId, recipient.id, recipient.email]);
      }
      
      // Update notification status
      await db.execute(`
        UPDATE notifications 
        SET status = 'sent', sent_at = NOW(), sent_count = ?
        WHERE id = ?
      `, [recipientList.length, notificationId]);
      
      // TODO: Implement actual email sending logic here
      // This would integrate with your email service provider
      
      res.json({ 
        message: 'Notification sent successfully',
        notificationId,
        sentCount: recipientList.length
      });
    } else {
      res.json({ 
        message: 'Notification scheduled successfully',
        notificationId
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get notification delivery status
router.get('/notifications/:id/deliveries', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const [deliveries] = await db.execute(`
      SELECT 
        nd.id,
        nd.user_id,
        nd.email,
        nd.status,
        nd.sent_at,
        nd.opened_at,
        nd.error_message,
        u.display_name as recipient_name
      FROM notification_deliveries nd
      LEFT JOIN users u ON nd.user_id = u.id
      WHERE nd.notification_id = ?
      ORDER BY nd.created_at DESC
    `, [id]);
    
    // Get delivery statistics
    const [stats] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
        SUM(CASE WHEN status = 'opened' THEN 1 ELSE 0 END) as opened,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
      FROM notification_deliveries
      WHERE notification_id = ?
    `, [id]);
    
    res.json({
      deliveries: deliveries || [],
      statistics: stats[0] || {}
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get alert configurations
router.get('/alerts/configurations', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [configs] = await db.execute(`
      SELECT 
        id,
        alert_type,
        trigger_condition,
        threshold_value,
        notification_channels,
        is_active,
        created_by,
        created_at,
        updated_at
      FROM alert_configurations
      ORDER BY alert_type
    `);
    
    res.json({ data: configs || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create/update alert configuration
router.post('/alerts/configurations', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { alert_type, trigger_condition, threshold_value, notification_channels, is_active } = req.body;
    const createdBy = req.user.id;
    
    // Check if configuration exists
    const [existing] = await db.execute(`
      SELECT id FROM alert_configurations WHERE alert_type = ?
    `, [alert_type]);
    
    if (existing.length > 0) {
      // Update existing
      await db.execute(`
        UPDATE alert_configurations 
        SET trigger_condition = ?, threshold_value = ?, notification_channels = ?, 
            is_active = ?, updated_at = NOW()
        WHERE id = ?
      `, [trigger_condition, threshold_value, JSON.stringify(notification_channels), is_active, existing[0].id]);
    } else {
      // Create new
      await db.execute(`
        INSERT INTO alert_configurations (
          alert_type, trigger_condition, threshold_value, notification_channels, 
          is_active, created_by
        ) VALUES (?, ?, ?, ?, ?, ?)
      `, [alert_type, trigger_condition, threshold_value, JSON.stringify(notification_channels), is_active, createdBy]);
    }
    
    res.json({ message: 'Alert configuration saved successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get campaigns
router.get('/campaigns', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { limit = 50, offset = 0, status } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    
    if (status && status !== 'all') {
      whereClause += ' AND c.status = ?';
      params.push(status);
    }
    
    const [campaigns] = await db.execute(`
      SELECT 
        c.id,
        c.name,
        c.description,
        c.type,
        c.target_audience,
        c.start_date,
        c.end_date,
        c.status,
        c.message_count,
        c.sent_count,
        c.open_count,
        c.click_count,
        c.created_by,
        c.created_at,
        creator.display_name as creator_name
      FROM campaigns c
      LEFT JOIN users creator ON c.created_by = creator.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit as string), parseInt(offset as string)]);
    
    // Get total count
    const [countResult] = await db.execute(`
      SELECT COUNT(*) as total FROM campaigns c ${whereClause}
    `, params);
    
    res.json({
      data: campaigns || [],
      total: countResult[0]?.total || 0,
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: countResult[0]?.total || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create campaign
router.post('/campaigns', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { name, description, type, target_audience, start_date, end_date, messages } = req.body;
    const createdBy = req.user.id;
    
    // Create campaign
    const [result] = await db.execute(`
      INSERT INTO campaigns (
        name, description, type, target_audience, start_date, end_date, 
        status, message_count, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, type, target_audience, start_date, end_date, 
        'draft', messages?.length || 0, createdBy]);
    
    const campaignId = result.insertId;
    
    // Create campaign messages
    if (messages && messages.length > 0) {
      for (const message of messages) {
        await db.execute(`
          INSERT INTO campaign_messages (
            campaign_id, subject, content, send_at, order_index
          ) VALUES (?, ?, ?, ?, ?)
        `, [campaignId, message.subject, message.content, message.send_at, message.order_index]);
      }
    }
    
    res.json({ 
      message: 'Campaign created successfully',
      campaignId
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Launch campaign
router.post('/campaigns/:id/launch', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get campaign details
    const [campaign] = await db.execute(`
      SELECT * FROM campaigns WHERE id = ?
    `, [id]);
    
    if (campaign.length === 0) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    
    const campaignData = campaign[0];
    
    // Get target audience
    let recipientList = [];
    
    if (campaignData.target_audience === 'all_users') {
      const [allUsers] = await db.execute('SELECT id, email, display_name FROM users WHERE is_active = 1');
      recipientList = allUsers;
    } else if (campaignData.target_audience === 'authorities') {
      const [authorities] = await db.execute(`
        SELECT u.id, u.email, u.display_name 
        FROM users u 
        JOIN user_roles ur ON u.id = ur.user_id 
        WHERE ur.role = 'authority' AND u.is_active = 1
      `);
      recipientList = authorities;
    }
    
    // Get campaign messages
    const [messages] = await db.execute(`
      SELECT * FROM campaign_messages 
      WHERE campaign_id = ? 
      ORDER BY order_index
    `, [id]);
    
    // Create campaign deliveries for each message
    for (const message of messages) {
      for (const recipient of recipientList) {
        await db.execute(`
          INSERT INTO campaign_deliveries (
            campaign_id, message_id, user_id, email, status, scheduled_at
          ) VALUES (?, ?, ?, ?, 'scheduled', ?)
        `, [id, message.id, recipient.id, recipient.email, message.send_at]);
      }
    }
    
    // Update campaign status
    await db.execute(`
      UPDATE campaigns 
      SET status = 'active', sent_count = ?
      WHERE id = ?
    `, [recipientList.length * messages.length, id]);
    
    res.json({ 
      message: 'Campaign launched successfully',
      totalDeliveries: recipientList.length * messages.length
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get campaign statistics
router.get('/campaigns/:id/statistics', authenticateToken, requireRole(['admin', 'authority']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get delivery statistics
    const [deliveryStats] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
        SUM(CASE WHEN status = 'opened' THEN 1 ELSE 0 END) as opened,
        SUM(CASE WHEN status = 'clicked' THEN 1 ELSE 0 END) as clicked,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
      FROM campaign_deliveries
      WHERE campaign_id = ?
    `, [id]);
    
    // Get message performance
    const [messageStats] = await db.execute(`
      SELECT 
        cm.subject,
        cd.status,
        COUNT(*) as count
      FROM campaign_deliveries cd
      JOIN campaign_messages cm ON cd.message_id = cm.id
      WHERE cd.campaign_id = ?
      GROUP BY cm.id, cm.subject, cd.status
      ORDER BY cm.order_index
    `, [id]);
    
    // Get engagement timeline
    const [timeline] = await db.execute(`
      SELECT 
        DATE(sent_at) as date,
        COUNT(*) as sent,
        SUM(CASE WHEN opened_at IS NOT NULL THEN 1 ELSE 0 END) as opened,
        SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) as clicked
      FROM campaign_deliveries
      WHERE campaign_id = ? AND sent_at IS NOT NULL
      GROUP BY DATE(sent_at)
      ORDER BY date
    `, [id]);
    
    res.json({
      deliveryStats: deliveryStats[0] || {},
      messageStats: messageStats || [],
      timeline: timeline || []
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// System Configuration & Maintenance Routes

// Get media uploads
router.get('/media/uploads', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { limit = 50, offset = 0, type, date_from, date_to } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    
    if (type && type !== 'all') {
      whereClause += ' AND m.type = ?';
      params.push(type);
    }
    
    if (date_from) {
      whereClause += ' AND m.created_at >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      whereClause += ' AND m.created_at <= ?';
      params.push(date_to);
    }
    
    const [uploads] = await db.execute(`
      SELECT 
        m.id,
        m.filename,
        m.original_name,
        m.type,
        m.size,
        m.mime_type,
        m.path,
        m.created_at,
        u.display_name as uploaded_by
      FROM media_uploads m
      LEFT JOIN users u ON m.uploaded_by = u.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit as string), parseInt(offset as string)]);
    
    // Get total count and storage stats
    const [countResult] = await db.execute(`
      SELECT COUNT(*) as total FROM media_uploads m ${whereClause}
    `, params);
    
    const [storageStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_files,
        SUM(size) as total_size,
        type,
        AVG(size) as avg_size
      FROM media_uploads
      GROUP BY type
    `);
    
    res.json({
      data: uploads || [],
      total: countResult[0]?.total || 0,
      storageStats: storageStats || [],
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: countResult[0]?.total || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete media upload
router.delete('/media/uploads/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get file info before deletion
    const [fileInfo] = await db.execute(`
      SELECT * FROM media_uploads WHERE id = ?
    `, [id]);
    
    if (fileInfo.length === 0) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    const file = fileInfo[0];
    
    // TODO: Delete actual file from storage
    // This would depend on your storage system (local, S3, etc.)
    
    // Delete from database
    await db.execute('DELETE FROM media_uploads WHERE id = ?', [id]);
    
    res.json({ message: 'File deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get system performance metrics
router.get('/system/performance', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { timeframe = '24' } = req.query; // hours
    
    // Get database performance
    const [dbStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_queries,
        AVG(CASE WHEN execution_time > 1000 THEN 1 ELSE 0 END) * 100 as slow_query_rate,
        MAX(CASE WHEN execution_time THEN execution_time ELSE 0 END) as max_execution_time
      FROM query_log
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
    `, [parseInt(timeframe as string)]);
    
    // Get API performance
    const [apiStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_requests,
        AVG(response_time) as avg_response_time,
        MAX(response_time) as max_response_time,
        SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as error_count,
        SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) / COUNT(*) * 100 as error_rate
      FROM api_logs
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
    `, [parseInt(timeframe as string)]);
    
    // Get system resource usage (simulated)
    const systemStats = {
      cpu_usage: Math.random() * 100,
      memory_usage: Math.random() * 100,
      disk_usage: Math.random() * 100,
      network_in: Math.random() * 1000,
      network_out: Math.random() * 1000
    };
    
    // Get active users
    const [activeUsers] = await db.execute(`
      SELECT COUNT(DISTINCT user_id) as active_users
      FROM user_sessions
      WHERE last_activity >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
    `);
    
    res.json({
      database: dbStats[0] || {},
      api: apiStats[0] || {},
      system: systemStats,
      activeUsers: activeUsers[0]?.active_users || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get API configurations
router.get('/system/api-configs', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [configs] = await db.execute(`
      SELECT 
        id,
        api_name,
        api_key,
        endpoint_url,
        rate_limit,
        timeout,
        is_active,
        created_by,
        created_at,
        updated_at
      FROM api_configurations
      ORDER BY api_name
    `);
    
    res.json({ data: configs || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update API configuration
router.post('/system/api-configs', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { api_name, api_key, endpoint_url, rate_limit, timeout, is_active } = req.body;
    const createdBy = req.user.id;
    
    // Check if configuration exists
    const [existing] = await db.execute(`
      SELECT id FROM api_configurations WHERE api_name = ?
    `, [api_name]);
    
    if (existing.length > 0) {
      // Update existing
      await db.execute(`
        UPDATE api_configurations 
        SET api_key = ?, endpoint_url = ?, rate_limit = ?, timeout = ?, 
            is_active = ?, updated_at = NOW()
        WHERE id = ?
      `, [api_key, endpoint_url, rate_limit, timeout, is_active, existing[0].id]);
    } else {
      // Create new
      await db.execute(`
        INSERT INTO api_configurations (
          api_name, api_key, endpoint_url, rate_limit, timeout, is_active, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [api_name, api_key, endpoint_url, rate_limit, timeout, is_active, createdBy]);
    }
    
    res.json({ message: 'API configuration saved successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get backup configurations
router.get('/system/backups', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [backups] = await db.execute(`
      SELECT 
        id,
        backup_name,
        backup_type,
        frequency,
        retention_days,
        last_run_at,
        next_run_at,
        status,
        file_size,
        file_path,
        created_by,
        created_at
      FROM backup_configurations
      ORDER BY last_run_at DESC
    `);
    
    res.json({ data: backups || [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create backup configuration
router.post('/system/backups', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { backup_name, backup_type, frequency, retention_days } = req.body;
    const createdBy = req.user.id;
    
    await db.execute(`
      INSERT INTO backup_configurations (
        backup_name, backup_type, frequency, retention_days, status, created_by
      ) VALUES (?, ?, ?, ?, 'active', ?)
    `, [backup_name, backup_type, frequency, retention_days, createdBy]);
    
    res.json({ message: 'Backup configuration created successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Run manual backup
router.post('/system/backups/:id/run', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Update status to running
    await db.execute(`
      UPDATE backup_configurations 
      SET status = 'running', last_run_at = NOW()
      WHERE id = ?
    `, [id]);
    
    // TODO: Implement actual backup logic here
    // This would depend on your backup system
    
    // Simulate backup completion
    setTimeout(async () => {
      await db.execute(`
        UPDATE backup_configurations 
        SET status = 'completed', file_size = ?, file_path = ?
        WHERE id = ?
      `, [Math.random() * 1000000, '/backups/backup_' + Date.now() + '.sql', id]);
    }, 5000);
    
    res.json({ message: 'Backup started successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get system updates
router.get('/system/updates', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [updates] = await db.execute(`
      SELECT 
        id,
        version,
        release_notes,
        update_type,
        status,
        released_at,
        applied_at,
        created_by
      FROM system_updates
      ORDER BY released_at DESC
    `);
    
    // Get current version
    const currentVersion = {
      version: '1.0.0',
      build: '2024033101',
      environment: process.env.NODE_ENV || 'development'
    };
    
    res.json({
      current: currentVersion,
      available: updates || []
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Apply system update
router.post('/system/updates/:id/apply', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Update status
    await db.execute(`
      UPDATE system_updates 
      SET status = 'applying', applied_at = NOW()
      WHERE id = ?
    `, [id]);
    
    // TODO: Implement actual update logic here
    // This would depend on your update system
    
    // Simulate update completion
    setTimeout(async () => {
      await db.execute(`
        UPDATE system_updates 
        SET status = 'completed'
        WHERE id = ?
      `, [id]);
    }, 10000);
    
    res.json({ message: 'Update started successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get system logs
router.get('/system/logs', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { limit = 100, offset = 0, level, date_from, date_to } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    
    if (level && level !== 'all') {
      whereClause += ' AND level = ?';
      params.push(level);
    }
    
    if (date_from) {
      whereClause += ' AND created_at >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      whereClause += ' AND created_at <= ?';
      params.push(date_to);
    }
    
    const [logs] = await db.execute(`
      SELECT 
        id,
        level,
        message,
        context,
        created_at,
        source
      FROM system_logs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit as string), parseInt(offset as string)]);
    
    // Get total count
    const [countResult] = await db.execute(`
      SELECT COUNT(*) as total FROM system_logs ${whereClause}
    `, params);
    
    res.json({
      data: logs || [],
      total: countResult[0]?.total || 0,
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: countResult[0]?.total || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
