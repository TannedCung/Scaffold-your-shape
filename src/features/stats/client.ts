import { apiFetch } from '@/lib/fetcher';
import type { DashboardStats, ProfileStats } from '@/features/stats/model';

export const getDashboardStats = () => apiFetch<DashboardStats>('/api/stats/dashboard');

export const getProfileStats = () => apiFetch<ProfileStats>('/api/stats/profile');
