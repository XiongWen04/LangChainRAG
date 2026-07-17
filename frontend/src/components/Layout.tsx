import { Layout as AntLayout, Menu, Button, Dropdown, Avatar, Badge, Space } from 'antd';
import {
  MessageOutlined,
  DatabaseOutlined,
  UserOutlined,
  LogoutOutlined,
  KeyOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useState } from 'react';
import { ChangePasswordModal } from './ChangePasswordModal';

const { Header, Sider, Content } = AntLayout;

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/chat',
      icon: <MessageOutlined />,
      label: '问答对话',
    },
    ...(user?.role === 'admin'
      ? [
          {
            key: '/kb',
            icon: <DatabaseOutlined />,
            label: '知识库管理',
          },
        ]
      : []),
  ];

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: '个人信息',
      },
      {
        key: 'password',
        icon: <KeyOutlined />,
        label: '修改密码',
      },
      { type: 'divider' as const },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        danger: true,
      },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === 'logout') handleLogout();
      if (key === 'password') setPwModalOpen(true);
      if (key === 'profile') navigate('/profile');
    },
  };

  const userRoleBadge = user?.role === 'admin' ? { dot: true, color: '#ff4d4f' } : undefined;

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        width={240}
        collapsedWidth={0}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        className="layout-sider"
        style={{
          position: 'static',
          zIndex: 100,
          height: '100vh',
          overflow: 'auto',
        }}
      >
        <div className="sider-header">
          <div className="sider-logo">📚</div>
          <div className="sider-title">
            {collapsed ? '' : 'RAG 知识库'}
          </div>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => {
            navigate(key);
          }}
          style={{
            border: 'none',
            fontSize: 14,
            paddingTop: 8,
          }}
        />

        <div style={{ flex: 1 }} />

        {/* 底部用户信息 */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid rgba(0,0,0,0.06)',
          }}
        >
          <Dropdown menu={userMenu} trigger={['click']}>
            <Button
              type="text"
              style={{
                width: '100%',
                height: 44,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 10,
                padding: '4px 8px',
                borderRadius: 8,
              }}
            >
              <Badge {...(userRoleBadge || {})} offset={[-2, 2]}>
                <Avatar
                  size={28}
                  style={{
                    backgroundColor: user?.role === 'admin' ? '#ff4d4f' : '#1677ff',
                    flexShrink: 0,
                  }}
                >
                  {user?.username?.[0]?.toUpperCase()}
                </Avatar>
              </Badge>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#1a1a1a',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.username}
              </span>
            </Button>
          </Dropdown>
        </div>
      </Sider>

      <AntLayout>
        <Header className="layout-header">
          <Space>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: 16, width: 40, height: 40 }}
            />
          </Space>

          <Space size={8} style={{ marginLeft: 'auto' }}>
            <Dropdown menu={userMenu}>
              <Button
                type="text"
                style={{
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 12px',
                  borderRadius: 8,
                }}
              >
                <Badge {...(userRoleBadge || {})} offset={[-2, 2]}>
                  <Avatar
                    size={26}
                    style={{
                      backgroundColor: user?.role === 'admin' ? '#ff4d4f' : '#1677ff',
                    }}
                  >
                    {user?.username?.[0]?.toUpperCase()}
                  </Avatar>
                </Badge>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{user?.username}</span>
              </Button>
            </Dropdown>
          </Space>
        </Header>

        <Content className="layout-content" style={{ margin: 0, minHeight: 'calc(100vh - 56px)' }}>
          <Outlet />
        </Content>
      </AntLayout>

      <ChangePasswordModal open={pwModalOpen} onClose={() => setPwModalOpen(false)} />
    </AntLayout>
  );
}
