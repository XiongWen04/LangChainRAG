import { Modal, Form, Input, message } from 'antd';
import { useAuthStore } from '../stores/authStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ open, onClose }: Props) {
  const [form] = Form.useForm();
  const { changePassword } = useAuthStore();

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      await changePassword(values.oldPassword, values.newPassword);
      message.success('密码修改成功');
      form.resetFields();
      onClose();
    } catch {
      message.error('密码修改失败，请检查旧密码是否正确');
    }
  };

  return (
    <Modal title="修改密码" open={open} onOk={handleSubmit} onCancel={onClose} okText="确认" cancelText="取消">
      <Form form={form} layout="vertical">
        <Form.Item name="oldPassword" label="旧密码" rules={[{ required: true, message: '请输入旧密码' }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item name="newPassword" label="新密码" rules={[{ required: true, min: 6, message: '密码至少6位' }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="确认新密码"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: '请确认新密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                return Promise.reject(new Error('两次输入的密码不一致'));
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>
      </Form>
    </Modal>
  );
}
