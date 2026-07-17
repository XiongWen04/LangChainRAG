import { Card, Descriptions, Tag, Typography } from 'antd';
import { useAuthStore } from '../stores/authStore';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { useState } from 'react';

const { Title } = Typography;

export function ProfilePage() {
  const { user } = useAuthStore();
  const [pwModalOpen, setPwModalOpen] = useState(false);

  if (!user) return null;

  return (
    <div style={{ padding: 24, maxWidth: 600 }}>
      <Title level={4}>个人信息</Title>
      <Card>
        <Descriptions column={1}>
          <Descriptions.Item label="用户名">{user.username}</Descriptions.Item>
          <Descriptions.Item label="角色">
            <Tag color={user.role === 'admin' ? 'red' : 'blue'}>
              {user.role === 'admin' ? '管理员' : '普通用户'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="邮箱">{user.email || '未设置'}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={user.is_active ? 'green' : 'red'}>{user.is_active ? '正常' : '禁用'}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="注册时间">{new Date(user.created_at).toLocaleString()}</Descriptions.Item>
        </Descriptions>
        <a onClick={() => setPwModalOpen(true)} style={{ marginTop: 16, display: 'inline-block' }}>
          修改密码
        </a>
      </Card>
      <ChangePasswordModal open={pwModalOpen} onClose={() => setPwModalOpen(false)} />
    </div>
  );
}
