import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { demoStore } from '../services/demoStore.js';
import type { UserRole } from '../types/domain.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  accessToken: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication required. Please log in.', 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'Missing authentication token.', 'UNAUTHORIZED');
    }

    // Demo Mode verification (signed HMAC token, role fetched from server store)
    if (env.isDemoMode || token.startsWith('demo.')) {
      if (!env.isDemoMode && token.startsWith('demo.')) {
        throw new AppError(401, 'Demo tokens are disabled in production mode.', 'UNAUTHORIZED');
      }
      const payload = demoStore.verifySessionToken(token);
      if (!payload) {
        throw new AppError(401, 'Session expired or invalid. Please log in again.', 'UNAUTHORIZED');
      }
      const profile = demoStore.profiles.get(payload.sub);
      if (!profile) {
        throw new AppError(401, 'User account not found.', 'UNAUTHORIZED');
      }
      req.user = {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        accessToken: token,
      };
      next();
      return;
    }

    // Production Supabase JWT verification
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      throw new AppError(500, 'Authentication service is not configured.', 'AUTH_CONFIG_ERROR');
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      throw new AppError(401, 'Invalid or expired session token.', 'UNAUTHORIZED');
    }

    // Fetch authoritative role from database (never trust client headers or raw metadata)
    const { data: profileRow } = await supabaseAdmin
      .from('profiles')
      .select('role, email')
      .eq('id', data.user.id)
      .single();

    req.user = {
      id: data.user.id,
      email: profileRow?.email || data.user.email || '',
      role: (profileRow?.role as UserRole) || 'user',
      accessToken: token,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError(403, 'Administrator privileges required to access this resource.', 'FORBIDDEN'));
    return;
  }
  next();
}
