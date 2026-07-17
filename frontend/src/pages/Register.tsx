import { Form, Input, Button, message, Typography, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const { Title, Text } = Typography;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuthStore();

  const handleSubmit = async (values: { username: string; password: string; email?: string }) => {
    try {
      await register(values.username, values.password, values.email);
      message.success('注册成功，请登录');
      navigate('/login');
    } catch (err: any) {
      message.error(err.response?.data?.detail || '注册失败');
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
            🚀
          </div>
          <Title level={2} style={{ color: '#fff', margin: 0, marginBottom: 8, fontWeight: 700 }}>
            加入我们
          </Title>
          <Title level={4} style={{ color: 'rgba(255,255,255,0.7)', margin: 0, marginBottom: 32, fontWeight: 400 }}>
            开启智能知识库之旅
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { title: '智能问答', desc: '基于 RAG 技术，精准回答业务问题' },
              { title: '知识管理', desc: '集中管理企业文档，高效检索' },
              { title: '安全可靠', desc: '多用户权限控制，数据安全保障' },
            ].map((item, i) => (
              <div key={i}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: 600, display: 'block' }}>
                  {item.title}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                  {item.desc}
                </Text>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧注册表单 */}
        <div
          className="auth-card"
          style={{
            flex: 1,
            maxWidth: 460,
            borderRadius: 16,
          }}
        >
          <div style={{ padding: '32px 36px' }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div className="auth-logo">📝</div>
              <Title level={3} style={{ margin: 0, marginBottom: 4, fontWeight: 600 }}>
                创建账户
              </Title>
              <Text style={{ color: 'rgba(0, 0, 0, 0.45)' }}>注册一个新账户开始使用</Text>
            </div>

            <Form onFinish={handleSubmit} size="large" layout="vertical" requiredMark={false}>
              <Form.Item
                name="username"
                rules={[
                  { required: true, min: 2, message: '用户名至少 2 位' },
                ]}
                style={{ marginBottom: 20 }}
              >
                <Input
                  prefix={<UserOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="用户名"
                  variant="filled"
                />
              </Form.Item>
              <Form.Item name="email" style={{ marginBottom: 20 }}>
                <Input
                  prefix={<MailOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="邮箱（选填）"
                  variant="filled"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[
                  { required: true, min: 6, message: '密码至少 6 位' },
                ]}
                style={{ marginBottom: 20 }}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="密码"
                  variant="filled"
                />
              </Form.Item>
              <Form.Item
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) return Promise.resolve();
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
                style={{ marginBottom: 24 }}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
                  placeholder="确认密码"
                  variant="filled"
                />
              </Form.Item>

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
                  注 册
                </Button>
              </Form.Item>
            </Form>

            <Divider plain style={{ margin: '16px 0', color: 'rgba(0,0,0,0.25)', fontSize: 13 }}>
              已有账户？
            </Divider>

            <div style={{ textAlign: 'center' }}>
              <Link to="/login">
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
                  返回登录
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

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
