import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  authApi,
  applicationsApi,
  type SupplierData,
  type ApplicationData,
  type RegisterPayload,
} from '@/lib/api';

const TOKEN_KEY = 'xzb_token';
const USER_ID_KEY = 'xzb_user_id';

// 将 API 返回的 SupplierData 转为前端通用 Supplier 类型
interface Supplier {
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

interface Application {
  id: string;
  projectId: string;
  supplierId: string;
  status: string;
  message: string;
  createdAt: string;
  project?: {
    id: string;
    title: string;
    type: string;
    description: string;
    status: string;
  };
}

function mapSupplier(apiData: SupplierData): Supplier {
  return {
    id: apiData.id,
    phone: apiData.phone,
    companyName: apiData.companyName,
    creditCode: apiData.creditCode,
    contactName: apiData.contactName,
    email: apiData.email,
    fulltimeStaff: apiData.fulltimeStaff,
    parttimeStaff: apiData.parttimeStaff,
    projectExperience: apiData.projectExperience,
    intendedTypes: apiData.intendedTypes,
    status: apiData.status.toLowerCase(),
    rejectReason: apiData.rejectReason,
    createdAt: apiData.createdAt,
  };
}

function mapApplication(apiData: ApplicationData): Application {
  return {
    id: apiData.id,
    projectId: apiData.projectId,
    supplierId: apiData.supplierId,
    status: apiData.status.toLowerCase(),
    message: apiData.message,
    createdAt: apiData.createdAt,
    project: apiData.project
      ? {
          id: apiData.project.id,
          title: apiData.project.title,
          type: apiData.project.type,
          description: apiData.project.description,
          status: apiData.project.status.toLowerCase(),
        }
      : undefined,
  };
}

interface AuthContextType {
  user: Supplier | null;
  applications: Application[];
  loading: boolean;
  register: (data: RegisterPayload) => Promise<{ success: boolean; message: string }>;
  login: (phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  applyProject: (projectId: string, message: string) => Promise<{ success: boolean; message: string }>;
  hasApplied: (projectId: string) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Supplier | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // 初始化：如果有 token，自动获取用户信息
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      authApi.me()
        .then((res) => {
          setUser(mapSupplier(res.data));
        })
        .catch(() => {
          // token 无效，清除
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_ID_KEY);
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // 登录后自动加载申请列表
  useEffect(() => {
    if (user) {
      applicationsApi.mine()
        .then((data) => {
          setApplications(data.map(mapApplication));
        })
        .catch(() => {
          setApplications([]);
        });
    } else {
      setApplications([]);
    }
  }, [user?.id]);

  const register = useCallback(
    async (data: RegisterPayload): Promise<{ success: boolean; message: string }> => {
      try {
        const res = await authApi.register(data);
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_ID_KEY, res.data.supplier.id);
        setUser(mapSupplier(res.data.supplier));
        return { success: true, message: '注册成功' };
      } catch (err) {
        return { success: false, message: (err as Error).message || '注册失败' };
      }
    },
    []
  );

  const login = useCallback(
    async (phone: string, password: string): Promise<{ success: boolean; message: string }> => {
      try {
        const res = await authApi.login({ phone, password });
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_ID_KEY, res.data.supplier.id);
        setUser(mapSupplier(res.data.supplier));
        return { success: true, message: '登录成功' };
      } catch (err) {
        return { success: false, message: (err as Error).message || '登录失败' };
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_ID_KEY);
    setUser(null);
    setApplications([]);
  }, []);

  const applyProject = useCallback(
    async (projectId: string, message: string): Promise<{ success: boolean; message: string }> => {
      try {
        const res = await applicationsApi.submit(projectId, message);
        if (res.data) {
          const newApp = mapApplication(res.data);
          setApplications((prev) => [...prev, newApp]);
        }
        return { success: true, message: '申请已提交，我们将在3个工作日内审核' };
      } catch (err) {
        return { success: false, message: (err as Error).message || '申请失败' };
      }
    },
    []
  );

  const hasApplied = useCallback(
    (projectId: string): boolean => {
      return applications.some((a) => a.projectId === projectId);
    },
    [applications]
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(mapSupplier(res.data));
    } catch {
      // ignore
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        applications,
        loading,
        register,
        login,
        logout,
        applyProject,
        hasApplied,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内部使用');
  return ctx;
}
