// 前端 API 客户端 — 所有与后端通信的请求都走这里

import type { AnnotationProject, ProjectType, ProjectStatus } from '@/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// 通用请求方法
async function request<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('xzb_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: '请求失败' }));
    throw new Error(body.message || `请求错误 ${res.status}`);
  }

  return res.json();
}

// ===== 数据转换器：后端数据 → 前端格式 =====

// 后端原始项目数据
interface RawProject {
  id: string;
  title: string;
  type: string;
  description: string;
  requirements: string;
  scale: string;
  duration: string;
  teamSize: string;
  settlement: string;
  deadline: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt?: string;
}

// 后端 status → 前端 status
function transformStatus(status: string): ProjectStatus {
  const map: Record<string, ProjectStatus> = {
    RECRUITING: 'recruiting',
    IN_PROGRESS: 'ongoing',
    COMPLETED: 'closed',
    PAUSED: 'closed',
  };
  return map[status] || 'closed';
}

// 后端 type → 前端 type（voice → audio 统一）
function transformType(type: string): ProjectType {
  if (type === 'voice') return 'audio';
  return (type as ProjectType) || 'other';
}

// requirements 逗号分隔字符串 → 数组
function transformRequirements(req: string): string[] {
  if (!req) return [];
  return req.split(',').map((s) => s.trim()).filter(Boolean);
}

// 从 requirements 和 type 生成标签
function generateTags(req: string, type: ProjectType): string[] {
  const typeLabels: Record<ProjectType, string[]> = {
    image: ['图像标注'],
    text: ['文本标注'],
    audio: ['语音标注'],
    video: ['视频标注'],
    '3d': ['3D标注'],
    rlhf: ['RLHF', '大模型'],
    collection: ['数据采集'],
    other: ['其他'],
  };
  const tags = [...(typeLabels[type] || [])];
  const reqs = transformRequirements(req);
  // 取前 2 个要求作为标签
  reqs.slice(0, 2).forEach((r) => {
    if (!tags.includes(r)) tags.push(r);
  });
  return tags;
}

// 完整项目数据转换
function transformProject(raw: RawProject): AnnotationProject {
  const type = transformType(raw.type);
  return {
    id: raw.id,
    title: raw.title,
    type,
    status: transformStatus(raw.status),
    description: raw.description,
    requirements: transformRequirements(raw.requirements),
    scale: raw.scale,
    duration: raw.duration,
    teamSize: raw.teamSize,
    settlement: raw.settlement,
    tags: generateTags(raw.requirements, type),
    createdAt: raw.createdAt,
    deadline: raw.deadline,
  };
}

// ===== Auth API =====

export interface RegisterPayload {
  phone: string;
  password: string;
  companyName: string;
  creditCode: string;
  contactName: string;
  email: string;
  fulltimeStaff: number;
  parttimeStaff: number;
  projectExperience: string;
  intendedTypes: string;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface SupplierData {
  id: string;
  phone: string;
  companyName: string;
  creditCode: string;
  contactName: string;
  email: string;
  fulltimeStaff: number;
  parttimeStaff: number;
  projectExperience: string;
  intendedTypes: string;
  status: string;
  rejectReason?: string;
  createdAt: string;
}

export interface AuthResponse {
  supplier: SupplierData;
  token: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: LoginPayload) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  me: () => request<SupplierData>('/auth/me'),

  uploadFile: async (file: File, type: 'license' | 'qualification'): Promise<{ path: string; filename: string }> => {
    const token = localStorage.getItem('xzb_token');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    const res = await fetch(`${API_BASE}/auth/upload`, {
      method: 'POST',
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  },
};

// ===== Projects API =====

export const projectsApi = {
  list: async (params?: { type?: string; status?: string; keyword?: string }): Promise<AnnotationProject[]> => {
    const query = new URLSearchParams();
    if (params?.type && params.type !== 'all') query.set('type', params.type === 'audio' ? 'voice' : params.type);
    if (params?.status && params.status !== 'all') {
      const statusMap: Record<string, string> = {
        recruiting: 'RECRUITING',
        ongoing: 'IN_PROGRESS',
        closed: 'COMPLETED',
      };
      query.set('status', statusMap[params.status] || params.status);
    }
    if (params?.keyword) query.set('keyword', params.keyword);
    const qs = query.toString();
    const res = await request<RawProject[]>(`/projects${qs ? `?${qs}` : ''}`);
    return res.data.map(transformProject);
  },

  detail: async (id: string): Promise<AnnotationProject> => {
    const res = await request<RawProject>(`/projects/${id}`);
    return transformProject(res.data);
  },
};

// ===== Applications API =====

export interface ApplicationData {
  id: string;
  supplierId: string;
  projectId: string;
  message: string;
  status: string;
  rejectReason?: string;
  createdAt: string;
  project: AnnotationProject;
}

// 后端申请记录转换
interface RawApplication {
  id: string;
  supplierId: string;
  projectId: string;
  message: string;
  status: string;
  rejectReason?: string;
  createdAt: string;
  project: RawProject;
}

function transformApplicationStatus(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'pending',
    UNDER_REVIEW: 'reviewing',
    APPROVED: 'accepted',
    REJECTED: 'rejected',
  };
  return map[status] || 'pending';
}

export const applicationsApi = {
  submit: async (projectId: string, message?: string): Promise<{ success: boolean; message: string; data?: ApplicationData }> => {
    const res = await request<RawApplication>('/applications', {
      method: 'POST',
      body: JSON.stringify({ projectId, message }),
    });
    return {
      success: res.success,
      message: res.message,
      data: res.data ? {
        ...res.data,
        status: transformApplicationStatus(res.data.status),
        project: transformProject(res.data.project),
      } : undefined,
    };
  },

  mine: async (): Promise<ApplicationData[]> => {
    const res = await request<RawApplication[]>('/applications/mine');
    return res.data.map((app) => ({
      ...app,
      status: transformApplicationStatus(app.status),
      project: transformProject(app.project),
    }));
  },
};

// ===== Admin API =====

export interface AdminSupplierData extends SupplierData {}

export interface AdminStats {
  totalSuppliers: number;
  pendingSuppliers: number;
  approvedSuppliers: number;
  totalProjects: number;
  recruitingProjects: number;
  totalApplications: number;
  pendingApplications: number;
}

export const adminApi = {
  login: (payload: { username: string; password: string }) =>
    request<{ token: string; admin: { id: string; username: string; name: string; role: string } }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  suppliers: async (): Promise<AdminSupplierData[]> => {
    const res = await request<SupplierData[]>('/admin/suppliers');
    return res.data;
  },

  reviewSupplier: (id: string, status: string, rejectReason?: string) =>
    request<SupplierData>(`/admin/suppliers/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, rejectReason }),
    }),

  applications: async (): Promise<ApplicationData[]> => {
    const res = await request<RawApplication[]>('/admin/applications');
    return res.data.map((app) => ({
      ...app,
      status: transformApplicationStatus(app.status),
      project: transformProject(app.project),
    }));
  },

  reviewApplication: (id: string, status: string, rejectReason?: string) =>
    request<ApplicationData>(`/admin/applications/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, rejectReason }),
    }),

  createProject: (payload: Record<string, unknown>) =>
    request<RawProject>('/admin/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProject: (id: string, payload: Record<string, unknown>) =>
    request<RawProject>(`/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  stats: async (): Promise<AdminStats> => {
    const res = await request<AdminStats>('/admin/stats');
    return res.data;
  },
};
