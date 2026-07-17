import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useEffect } from 'react';
import { useAuthStore, registerChatReset } from './stores/authStore';
import { useChatStore } from './stores/chatStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/Layout';
import { LoginPage } from './pages/Login';
import { RegisterPage } from './pages/Register';
import { ChatPage } from './pages/Chat';
import { KbManagePage } from './pages/KbManage';
import { ProfilePage } from './pages/Profile';

function AppRoutes() {
  const { fetchUser, initialized } = useAuthStore();

  useEffect(() => {
    fetchUser();
    // 注册 chatStore 重置函数，用于账号切换时清除聊天缓存
    registerChatReset(() => useChatStore.getState().reset());
  }, []);

  if (!initialized) return null;

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/kb"
          element={
            <ProtectedRoute adminOnly>
              <KbManagePage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
          fontSize: 14,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif",
          colorBgLayout: '#f5f7fa',
          colorBgContainer: '#ffffff',
          boxShadowSecondary:
            '0 8px 24px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)',
        },
        components: {
          Button: {
            controlHeight: 40,
            borderRadius: 8,
            borderRadiusLG: 10,
            fontWeight: 500,
          },
          Input: {
            controlHeight: 44,
            borderRadius: 10,
            borderRadiusLG: 12,
          },
          Card: {
            borderRadius: 12,
            borderRadiusLG: 16,
          },
          Table: {
            borderRadius: 10,
            borderRadiusLG: 12,
          },
          Modal: {
            borderRadius: 12,
            borderRadiusLG: 16,
          },
          Menu: {
            borderRadius: 8,
            itemBorderRadius: 8,
            itemMarginInline: 8,
            itemHeight: 44,
          },
          Tag: {
            borderRadius: 6,
          },
        },
      }}
    >
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ConfigProvider>
  );
}
