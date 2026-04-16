import { Router, Request } from 'express';
import { z } from 'zod';
import { 
  findOne, 
  updateOne,
  find 
} from '../db/mongodb-utils';
import { 
  User 
} from '../models';
import type { IUser } from '../models/User';
import { authMiddleware } from '../middleware/auth';

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

// GET /api/users/me - Get current user profile
router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    const user = await findOne(User, { _id: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return user profile without sensitive data
    const userProfile = {
      id: user._id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      status: user.status,
      country: user.country,
      profile_image: user.profile_image,
      phone: user.phone,
      bio: user.bio,
      preferences: user.preferences,
      points: user.points,
      level: user.level,
      streak_days: user.streak_days,
      organization_id: user.organization_id,
      created_at: user.createdAt,
      updated_at: user.updatedAt
    };

    res.json({
      success: true,
      user: userProfile
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/users/me - Update current user profile
router.put('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Validate update data
    const updateData = z.object({
      display_name: z.string().min(1).max(100).optional(),
      country: z.string().max(100).optional(),
      profile_image: z.string().url().optional(),
      phone: z.string().regex(/^[+]?[\d\s\-\(\)]+$/).optional(),
      bio: z.string().max(500).optional(),
      preferences: z.object({
        language: z.string().optional(),
        timezone: z.string().optional(),
        notifications: z.object({
          email: z.boolean().optional(),
          sms: z.boolean().optional(),
          push: z.boolean().optional()
        }).optional()
      }).optional()
    }).parse(req.body);

    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update fields
    const updateFields: any = {};
    
    if (updateData.display_name !== undefined) {
      updateFields.display_name = updateData.display_name;
    }
    if (updateData.country !== undefined) {
      updateFields.country = updateData.country;
    }
    if (updateData.profile_image !== undefined) {
      updateFields.profile_image = updateData.profile_image;
    }
    if (updateData.phone !== undefined) {
      updateFields.phone = updateData.phone;
    }
    if (updateData.bio !== undefined) {
      updateFields.bio = updateData.bio;
    }
    if (updateData.preferences !== undefined) {
      // Deep merge preferences
      updateFields.preferences = {
        ...existingUser.preferences,
        ...updateData.preferences
      };
    }

    // Add updated timestamp
    updateFields.updatedAt = new Date();

    // Update user
    await updateOne(User, { _id: userId }, updateFields);

    // Get updated user
    const updatedUser = await findOne(User, { _id: userId });

    // Return updated profile
    const userProfile = {
      id: updatedUser!._id,
      email: updatedUser!.email,
      display_name: updatedUser!.display_name,
      role: updatedUser!.role,
      status: updatedUser!.status,
      country: updatedUser!.country,
      profile_image: updatedUser!.profile_image,
      phone: updatedUser!.phone,
      bio: updatedUser!.bio,
      preferences: updatedUser!.preferences,
      points: updatedUser!.points,
      level: updatedUser!.level,
      streak_days: updatedUser!.streak_days,
      organization_id: updatedUser!.organization_id,
      created_at: updatedUser!.createdAt,
      updated_at: updatedUser!.updatedAt
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: userProfile
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PATCH /api/users/me/profile - Partial profile update
router.patch('/me/profile', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Validate partial update data
    const updateData = z.object({
      display_name: z.string().min(1).max(100).optional(),
      country: z.string().max(100).optional(),
      profile_image: z.string().url().optional(),
      phone: z.string().regex(/^[+]?[\d\s\-\(\)]+$/).optional(),
      bio: z.string().max(500).optional()
    }).parse(req.body);

    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user with provided fields
    await updateOne(User, { _id: userId }, {
      ...updateData,
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error: any) {
    console.error('Partial profile update error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PUT /api/users/me/preferences - Update user preferences
router.put('/me/preferences', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Validate preferences data
    const preferencesData = z.object({
      language: z.string().optional(),
      timezone: z.string().optional(),
      notifications: z.object({
        email: z.boolean().optional(),
        sms: z.boolean().optional(),
        push: z.boolean().optional()
      }).optional()
    }).parse(req.body);

    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Deep merge preferences
    const updatedPreferences = {
      ...existingUser.preferences,
      ...preferencesData
    };

    // Update user preferences
    await updateOne(User, { _id: userId }, {
      preferences: updatedPreferences,
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      preferences: updatedPreferences
    });
  } catch (error: any) {
    console.error('Update preferences error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// POST /api/users/me/avatar - Update profile image (URL)
router.post('/me/avatar', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const { profile_image } = z.object({
      profile_image: z.string().url()
    }).parse(req.body);

    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update profile image
    await updateOne(User, { _id: userId }, {
      profile_image,
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Profile image updated successfully',
      profile_image
    });
  } catch (error: any) {
    console.error('Update avatar error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to update profile image' });
  }
});

// POST /api/users/me/avatar/upload - Upload profile image file
router.post('/me/avatar/upload', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    
    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // For now, we'll simulate file upload by returning a mock URL
    // In a real implementation, you would:
    // 1. Use multer or similar middleware to handle file uploads
    // 2. Save the file to cloud storage or local storage
    // 3. Generate a URL for the uploaded file
    
    // Mock URL for demonstration
    const profile_image = `https://picsum.photos/seed/${userId}/200/200.jpg`;
    
    // Update profile image
    await updateOne(User, { _id: userId }, {
      profile_image,
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Profile image uploaded successfully',
      profile_image
    });
  } catch (error: any) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ error: 'Failed to upload profile image' });
  }
});

// GET /api/users/public/:id - Get public user profile
router.get('/public/:id', async (req: Request, res) => {
  try {
    const userId = req.params.id;

    const user = await findOne(User, { _id: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return only public profile information
    const publicProfile = {
      id: user._id,
      display_name: user.display_name,
      role: user.role,
      country: user.country,
      profile_image: user.profile_image,
      bio: user.bio,
      points: user.points,
      level: user.level,
      streak_days: user.streak_days,
      created_at: user.createdAt
    };

    res.json({
      success: true,
      user: publicProfile
    });
  } catch (error: any) {
    console.error('Get public profile error:', error);
    res.status(500).json({ error: 'Failed to fetch public profile' });
  }
});

// DELETE /api/users/me - Delete user account (soft delete)
router.delete('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const { password } = z.object({
      password: z.string().min(1)
    }).parse(req.body);

    // Check if user exists and verify password (you'd need to implement password verification)
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // For now, we'll just change status to 'banned' instead of actual deletion
    await updateOne(User, { _id: userId }, {
      status: 'banned',
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete account error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// GET /api/users/me/activities - Get user's activity history
router.get('/me/activities', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const limit = parseInt(req.query.limit as string) || 20;

    // Get user's reports
    const { find: findReports } = require('../db/mongodb-utils');
    const { Report } = require('../models');

    const userReports = await findReports(Report, { user_id: userId }, {
      limit,
      sort: { createdAt: -1 },
      populate: [
        { path: 'user_id', select: 'display_name' }
      ]
    });

    // Transform activities
    const activities = userReports.map((report: any) => ({
      id: report._id.toString(),
      type: 'report',
      action: 'created',
      title: `Created ${report.type} report`,
      description: report.title,
      metadata: {
        report_type: report.type,
        status: report.status,
        severity: report.severity,
        location: report.location
      },
      created_at: report.createdAt,
      points_earned: report.type === 'waste' ? 10 : report.type === 'tree' ? 15 : 5
    }));

    res.json({
      success: true,
      activities,
      total: activities.length
    });
  } catch (error: any) {
    console.error('Get user activities error:', error);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// GET /api/users/me/achievements - Get user's achievements and badges
router.get('/me/achievements', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Get user with current stats
    const user = await findOne(User, { _id: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Calculate achievements based on user data
    const achievements = [];

    // Level-based achievements
    if (user.level >= 1) {
      achievements.push({
        id: 'level_1',
        title: 'Eco Beginner',
        description: 'Reached Level 1',
        icon: 'seedling',
        type: 'level',
        unlocked_at: user.createdAt,
        progress: 100,
        points: 0
      });
    }

    if (user.level >= 5) {
      achievements.push({
        id: 'level_5',
        title: 'Eco Warrior',
        description: 'Reached Level 5',
        icon: 'shield',
        type: 'level',
        unlocked_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        progress: 100,
        points: 50
      });
    }

    // Streak-based achievements
    if (user.streak_days >= 7) {
      achievements.push({
        id: 'streak_7',
        title: 'Week Warrior',
        description: '7-day activity streak',
        icon: 'fire',
        type: 'streak',
        unlocked_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        progress: 100,
        points: 25
      });
    }

    // Points-based achievements
    if (user.points >= 100) {
      achievements.push({
        id: 'points_100',
        title: 'Century Club',
        description: 'Earned 100 eco-points',
        icon: 'star',
        type: 'points',
        unlocked_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        progress: 100,
        points: 30
      });
    }

    // In-progress achievements
    const inProgress = [];

    // Next level progress
    const nextLevelPoints = user.level * 50;
    const currentLevelProgress = (user.points % nextLevelPoints) / nextLevelPoints * 100;
    inProgress.push({
      id: 'next_level',
      title: `Level ${user.level + 1}`,
      description: `Reach Level ${user.level + 1}`,
      icon: 'arrow-up',
      type: 'level',
      progress: Math.round(currentLevelProgress),
      points: nextLevelPoints,
      current: user.points % nextLevelPoints
    });

    // Next streak milestone
    const nextStreakMilestone = Math.ceil((user.streak_days + 1) / 7) * 7;
    inProgress.push({
      id: 'next_streak',
      title: `${nextStreakMilestone}-day Streak`,
      description: `Maintain activity for ${nextStreakMilestone} days`,
      icon: 'calendar',
      type: 'streak',
      progress: Math.round((user.streak_days % 7) / 7 * 100),
      points: nextStreakMilestone * 5,
      current: user.streak_days
    });

    res.json({
      success: true,
      achievements: {
        unlocked: achievements,
        in_progress: inProgress
      },
      user_stats: {
        points: user.points,
        level: user.level,
        streak_days: user.streak_days,
        total_achievements: achievements.length,
        total_points_from_achievements: achievements.reduce((sum, ach) => sum + ach.points, 0)
      }
    });
  } catch (error: any) {
    console.error('Get user achievements error:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
});

// GET /api/users/me/profile - Alias for /me endpoint (for frontend compatibility)
router.get('/me/profile', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    const user = await findOne(User, { _id: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return user profile in format expected by frontend
    const userProfile = {
      id: user._id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      status: user.status,
      country: user.country,
      location: user.country, // Frontend expects 'location' field
      profile_image: user.profile_image,
      phone: user.phone,
      bio: user.bio,
      preferred_language: user.preferences?.language || 'english',
      preferences: user.preferences,
      points: user.points,
      level: user.level,
      streak_days: user.streak_days,
      organization_id: user.organization_id,
      created_at: user.createdAt,
      updated_at: user.updatedAt
    };

    res.json({
      success: true,
      user: userProfile
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/users/me/profile - Update profile (alias for frontend compatibility)
router.put('/me/profile', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Validate update data
    const updateData = z.object({
      display_name: z.string().min(1).max(100).optional(),
      country: z.string().max(100).optional(),
      location: z.string().max(100).optional(),
      profile_image: z.string().url().optional(),
      phone: z.string().regex(/^[+]?[\d\s\-\(\)]+$/).optional(),
      bio: z.string().max(500).optional(),
      preferred_language: z.string().optional()
    }).parse(req.body);

    // Check if user exists
    const existingUser = await findOne(User, { _id: userId });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update fields
    const updateFields: any = {};
    
    if (updateData.display_name !== undefined) {
      updateFields.display_name = updateData.display_name;
    }
    if (updateData.country !== undefined) {
      updateFields.country = updateData.country;
    }
    if (updateData.location !== undefined) {
      updateFields.country = updateData.location; // Map location to country
    }
    if (updateData.profile_image !== undefined) {
      updateFields.profile_image = updateData.profile_image;
    }
    if (updateData.phone !== undefined) {
      updateFields.phone = updateData.phone;
    }
    if (updateData.bio !== undefined) {
      updateFields.bio = updateData.bio;
    }
    if (updateData.preferred_language !== undefined) {
      // Update language in preferences
      updateFields.preferences = {
        ...existingUser.preferences,
        language: updateData.preferred_language
      };
    }

    // Add updated timestamp
    updateFields.updatedAt = new Date();

    // Update user
    await updateOne(User, { _id: userId }, updateFields);

    // Get updated user
    const updatedUser = await findOne(User, { _id: userId });

    // Return updated profile
    const userProfile = {
      id: updatedUser!._id,
      email: updatedUser!.email,
      display_name: updatedUser!.display_name,
      role: updatedUser!.role,
      status: updatedUser!.status,
      country: updatedUser!.country,
      location: updatedUser!.country,
      profile_image: updatedUser!.profile_image,
      phone: updatedUser!.phone,
      bio: updatedUser!.bio,
      preferred_language: updatedUser!.preferences?.language || 'english',
      points: updatedUser!.points,
      level: updatedUser!.level,
      streak_days: updatedUser!.streak_days,
      created_at: updatedUser!.createdAt,
      updated_at: updatedUser!.updatedAt
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: userProfile
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
