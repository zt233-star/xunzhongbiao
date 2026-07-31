// 意向项目类型
export type ProjectType =
  | 'image'
  | 'text'
  | 'audio'
  | 'video'
  | '3d'
  | 'rlhf'
  | 'collection'
  | 'other';

// 项目状态
export type ProjectStatus = 'recruiting' | 'ongoing' | 'closed';

// 标注项目
export interface AnnotationProject {
  id: string;
  title: string;
  type: ProjectType;
  status: ProjectStatus;
  description: string;
  requirements: string[];
  scale: string;
  duration: string;
  teamSize: string;
  settlement: string;
  tags: string[];
  createdAt: string;
  deadline: string;
}

// 供应商/企业用户
export interface Supplier {
  id: string;
  phone: string;
  password: string;
  companyName: string;
  creditCode: string;
  contactName: string;
  email: string;
  fullTimeCount: number;
  partTimeCount: number;
  experience: string;
  projectTypes: ProjectType[];
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// 申请记录
export interface Application {
  id: string;
  projectId: string;
  supplierId: string;
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  message: string;
  createdAt: string;
}

// 注册数据
export interface RegisterData {
  phone: string;
  password: string;
  companyName: string;
  creditCode: string;
  contactName: string;
  email: string;
  fullTimeCount: number;
  partTimeCount: number;
  experience: string;
  projectTypes: ProjectType[];
}

// 项目类型标签映射
export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  image: '图像标注',
  text: '文本标注',
  audio: '语音标注',
  video: '视频标注',
  '3d': '3D点云标注',
  rlhf: '大模型RLHF',
  collection: '数据采集',
  other: '其他',
};

// 项目类型选项（用于注册表单）
export const PROJECT_TYPE_OPTIONS: { value: ProjectType; label: string }[] = [
  { value: 'image', label: '图像标注' },
  { value: 'text', label: '文本标注' },
  { value: 'audio', label: '语音标注' },
  { value: 'video', label: '视频标注' },
  { value: '3d', label: '3D点云标注' },
  { value: 'rlhf', label: '大模型RLHF' },
  { value: 'collection', label: '数据采集' },
  { value: 'other', label: '其他' },
];

// 项目状态标签映射
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  recruiting: '招募中',
  ongoing: '进行中',
  closed: '已结束',
};

// 申请状态标签映射
export const APPLICATION_STATUS_LABELS: Record<
  Application['status'],
  string
> = {
  pending: '待审核',
  reviewing: '审核中',
  accepted: '已通过',
  rejected: '未通过',
};
