import { Card, Tag, Typography, Button, Avatar, Space } from 'antd';
import { UserOutlined, KeyOutlined, CalendarOutlined, MailOutlined, SafetyOutlined } from '@ant-design/icons';
import { useAuthStore } from '../stores/authStore';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { useState } from 'react';

const { Title, Text } = Typography;

export function ProfilePage() {
  const { user } = useAuthStore();
  const [pwModalOpen, setPwModalOpen] = useState(false);

  if (!user) return null;

  const roleConfig = {
    admin: { color: 'red', label: '管理员', icon: '🔑' },
    user: { color: 'blue', label: '普通用户', icon: '👤' },
  }[user.role] || { color: 'default', label: user.role, icon: '👤' };

  return (
    <div style={{ padding: 32, maxWidth: 720, margin: '0 auto' }}>
      {/* 页面头部 */}
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0, marginBottom: 4, fontWeight: 600 }}>
          个人信息
        </Title>
        <Text style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13 }}>
          管理您的账户信息和安全设置
        </Text>
      </div>

      {/* 用户头像卡片 */}
      <Card
        style={{
          borderRadius: 12,
          marginBottom: 16,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Avatar
            size={64}
            style={{
              backgroundColor: user.role === 'admin' ? '#ff4d4f' : '#1677ff',
              fontSize: 28,
              boxShadow: '0 4px 12px rgba(22, 119, 255, 0.2)',
            }}
          >
            {user.username[0]?.toUpperCase()}
          </Avatar>
          <div>
            <Title level={4} style={{ margin: 0, marginBottom: 4 }}>
              {user.username}
            </Title>
            <Space>
              <Tag color={roleConfig.color} style={{ borderRadius: 4, fontSize: 12 }}>
                {roleConfig.icon} {roleConfig.label}
              </Tag>
              {user.is_active && (
                <Tag color="green" style={{ borderRadius: 4, fontSize: 12 }}>
                  ✓ 正常
                </Tag>
              )}
            </Space>
          </div>
        </div>
      </Card>

      {/* 详细信息 */}
      <Card
        style={{
          borderRadius: 12,
          marginBottom: 16,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
        title={
          <Space>
            <SafetyOutlined style={{ color: '#1677ff' }} />
            <span style={{ fontSize: 15, fontWeight: 600 }}>账户详情</span>
          </Space>
        }
        styles={{ header: { padding: '16px 20px', borderBottom: '1px solid rgba(0,0,0,0.06)' }, body: { padding: 0 } }}
      >
        <div style={{ padding: '20px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <UserOutlined /> 用户名
              </Text>
              <Text style={{ fontWeight: 500, fontSize: 14 }}>{user.username}</Text>
            </div>
            <div>
              <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <SafetyOutlined /> 角色
              </Text>
              <Tag color={roleConfig.color} style={{ borderRadius: 4 }}>
                {roleConfig.label}
              </Tag>
            </div>
            <div>
              <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <MailOutlined /> 邮箱
              </Text>
              <Text style={{ fontWeight: 500, fontSize: 14 }}>{user.email || '未设置'}</Text>
            </div>
            <div>
              <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <CalendarOutlined /> 注册时间
              </Text>
              <Text style={{ fontWeight: 500, fontSize: 14 }}>
                {new Date(user.created_at).toLocaleString('zh-CN')}
              </Text>
            </div>
          </div>
        </div>
      </Card>

      {/* 安全设置 */}
      <Card
        style={{
          borderRadius: 12,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
        title={
          <Space>
            <KeyOutlined style={{ color: '#1677ff' }} />
            <span style={{ fontSize: 15, fontWeight: 600 }}>安全设置</span>
          </Space>
        }
        styles={{ header: { padding: '16px 20px', borderBottom: '1px solid rgba(0,0,0,0.06)' }, body: { padding: 0 } }}
      >
        <div
          style={{
            padding: '20px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text style={{ fontWeight: 500, display: 'block', marginBottom: 2 }}>修改密码</Text>
            <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)' }}>
              定期更换密码可以提高账户安全性
            </Text>
          </div>
          <Button
            icon={<KeyOutlined />}
            onClick={() => setPwModalOpen(true)}
            style={{ borderRadius: 8, flexShrink: 0 }}
          >
            修改密码
          </Button>
        </div>
      </Card>

      <ChangePasswordModal open={pwModalOpen} onClose={() => setPwModalOpen(false)} />
    </div>
  );
}
