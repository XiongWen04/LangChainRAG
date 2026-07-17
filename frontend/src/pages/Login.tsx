import { Form, Input, Button, message, Typography, Divider } from 'antd';
import { UserOutlined, LockOutlined, RobotOutlined, SafetyOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const { Title, Text } = Typography;

const features = [
  { icon: <RobotOutlined />, text: '智能 RAG 问答' },
  { icon: <SafetyOutlined />, text: '企业级安全权限' },
  { icon: <ThunderboltOutlined />, text: '实时流式响应' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleSubmit = async (values: { username: string; password: string }) => {
    try {
      await login(values.username, values.password);
      message.success('登录成功');
      navigate('/chat');
    } catch (err: any) {
      message.error(err.response?.data?.detail || '登录失败');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-grid" />
      <div
        style={{
          display: 'flex',
          position: 'relative',
          zIndex: 1,
          maxWidth: 920,
          width: '100%',
          margin: '0 24px',
        }}
      >
        {/* 左侧品牌面板 - 大屏显示 */}
        <div
          style={{
            display: 'none',
            flex: 1,
            background: 'linear-gradient(135deg, rgba(22, 119, 255, 0.08) 0%, rgba(99, 102, 241, 0.12) 100%)',
            borderRadius: '16px 0 0 16px',
            padding: '48px 40px',
            flexDirection: 'column',
            justifyContent: 'center',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRight: 'none',
          }}
          className="auth-brand-panel"
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: 'linear-gradient(135deg, #1677ff, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              marginBottom: 24,
              boxShadow: '0 8px 24px rgba(22, 119, 255, 0.3)',
            }}
          >
            📚
          </div>
          <Title level={2} style={{ color: '#fff', margin: 0, marginBottom: 8, fontWeight: 700 }}>
            RAG 知识库
          </Title>
          <Title level={4} style={{ color: 'rgba(255,255,255,0.7)', margin: 0, marginBottom: 32, fontWeight: 400 }}>
            企业级智能问答系统
          </Title>
          <div
            style={{
              width: 40,
              height: 3,
              background: 'linear-gradient(90deg, #1677ff, #6366f1)',
              borderRadius: 2,
              marginBottom: 32,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {features.map((f, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  color: 'rgba(255,255,255,0.8)',
                  fontSize: 15,
                }}
              >
                <span style={{ fontSize: 20, color: '#6366f1' }}>{f.icon}</span>
                {f.text}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 40 }}>
            <Text style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>
              基于 LangChain + 阿里云通义千问
            </Text>
          </div>
        </div>

        {/* 右侧登录表单卡片 */}
        <div
          className="auth-card"
          style={{
            flex: 1,
            maxWidth: 440,
            borderRadius: 16,
          }}
        >
          <div style={{ padding: '40px 36px' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div className="auth-logo">🔐</div>
              <Title level={3} style={{ margin: 0, marginBottom: 4, fontWeight: 600 }}>
                欢迎回来
              </Title>
              <Text style={{ color: 'rgba(0, 0, 0, 0.45)' }}>请登录您的账户以继续</Text>
            </div>

            <Form onFinish={handleSubmit} size="large" layout="vertical" requiredMark={false}>
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名' }]}
                style={{ marginBottom: 20 }}
              >
                <Input
                  prefix={<UserOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="用户名"
                  variant="filled"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
                style={{ marginBottom: 8 }}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="密码"
                  variant="filled"
                />
              </Form.Item>

              <div style={{ textAlign: 'right', marginBottom: 24 }}>
                <Text style={{ color: 'rgba(0,0,0,0.35)', fontSize: 12 }}>
                  默认管理员: admin / 123456
                </Text>
              </div>

              <Form.Item style={{ marginBottom: 16 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  style={{
                    height: 46,
                    borderRadius: 10,
                    fontSize: 16,
                    fontWeight: 500,
                    boxShadow: '0 4px 12px rgba(22, 119, 255, 0.35)',
                  }}
                >
                  登 录
                </Button>
              </Form.Item>
            </Form>

            <Divider plain style={{ margin: '16px 0', color: 'rgba(0,0,0,0.25)', fontSize: 13 }}>
              还没有账户？
            </Divider>

            <div style={{ textAlign: 'center' }}>
              <Link to="/register">
                <Button
                  type="default"
                  block
                  size="large"
                  style={{
                    height: 44,
                    borderRadius: 10,
                    fontSize: 14,
                    borderColor: 'rgba(0,0,0,0.15)',
                  }}
                >
                  创建新账户
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 内联样式：大屏显示左侧面板，表单卡片左侧圆角归零 */}
      <style>{`
        @media (min-width: 768px) {
          .auth-brand-panel {
            display: flex !important;
          }
          .auth-card {
            border-radius: 0 16px 16px 0 !important;
            max-width: 420px !important;
          }
        }
      `}</style>
    </div>
  );
}
