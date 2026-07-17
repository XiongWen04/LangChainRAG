import { useEffect, useRef, useState } from 'react';
import { Input, Button, List, Typography, Card, Space, Empty, Spin, Tag } from 'antd';
import { SendOutlined, PlusOutlined, DeleteOutlined, MessageOutlined, FileTextOutlined } from '@ant-design/icons';
import { useChatStore } from '../stores/chatStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const { Text, Title } = Typography;
const { TextArea } = Input;

export function ChatPage() {
  const {
    conversations,
    currentConvId,
    messages,
    citations,
    streaming,
    loadConversations,
    createConversation,
    deleteConversation,
    selectConversation,
    sendMessage,
  } = useChatStore();

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const content = inputValue.trim();
    if (!content || streaming) return;

    if (!currentConvId) {
      // 自动创建新会话
      const conv = await createConversation();
      await selectConversation(conv.id);
    }

    setInputValue('');
    await sendMessage(content);
  };

  const handleNewChat = async () => {
    const conv = await createConversation();
    await selectConversation(conv.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
      {/* 左侧会话列表 */}
      <div
        style={{
          width: sidebarOpen ? 280 : 0,
          overflow: 'hidden',
          borderRight: '1px solid #f0f0f0',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.2s',
        }}
      >
        <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0' }}>
          <Button type="primary" icon={<PlusOutlined />} block onClick={handleNewChat}>
            新建对话
          </Button>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <List
            dataSource={conversations}
            locale={{ emptyText: <Empty description="暂无对话" /> }}
            renderItem={(conv) => (
              <List.Item
                onClick={() => selectConversation(conv.id)}
                style={{
                  cursor: 'pointer',
                  padding: '12px 16px',
                  background: conv.id === currentConvId ? '#e6f4ff' : undefined,
                  borderLeft: conv.id === currentConvId ? '3px solid #1677ff' : '3px solid transparent',
                }}
                actions={[
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.id);
                    }}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={<MessageOutlined />}
                  title={<Text ellipsis>{conv.title}</Text>}
                  description={<Text type="secondary" style={{ fontSize: 12 }}>{new Date(conv.updated_at).toLocaleDateString()}</Text>}
                />
              </List.Item>
            )}
          />
        </div>
      </div>

      {/* 主对话区域 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 消息列表 */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px 48px' }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', marginTop: '20vh' }}>
              <Title level={4} type="secondary">开始一个新的对话</Title>
              <Text type="secondary">向知识库提问，获取基于商品的智能回答</Text>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} style={{ marginBottom: 24, maxWidth: 800, margin: '0 auto 24px' }}>
              <div style={{ display: 'flex', gap: 12, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <Card
                  style={{
                    maxWidth: '80%',
                    background: msg.role === 'user' ? '#1677ff' : '#f5f5f5',
                    color: msg.role === 'user' ? '#fff' : undefined,
                    borderRadius: 12,
                  }}
                  bodyStyle={{ padding: '12px 16px' }}
                >
                  {msg.role === 'assistant' ? (
                    <div className="markdown-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <Text style={{ color: '#fff', whiteSpace: 'pre-wrap' }}>{msg.content}</Text>
                  )}
                </Card>
              </div>

              {/* 引用展示 */}
              {msg.role === 'assistant' && msg.citations && msg.citations !== '[]' && msg.citations !== 'null' && (
                <div style={{ marginTop: 8, marginLeft: 60 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <FileTextOutlined /> 引用来源：
                  </Text>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                    {(() => {
                      try {
                        const cites = JSON.parse(msg.citations || '[]');
                        return cites.map((c: any) => (
                          <Tag key={c.id} color="blue" style={{ cursor: 'pointer', fontSize: 11 }}>
                            [{c.id}] {c.doc_name?.slice(0, 20)}
                          </Tag>
                        ));
                      } catch {
                        return null;
                      }
                    })()}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* 流式加载中 */}
          {streaming && (
            <div style={{ textAlign: 'center', padding: 12 }}>
              <Spin tip="AI 正在思考..." />
            </div>
          )}

          {/* 当前会话引用面板 */}
          {citations.length > 0 && !streaming && (
            <Card title="📄 引用来源" size="small" style={{ maxWidth: 800, margin: '16px auto' }}>
              {citations.map((c) => (
                <div key={c.id} style={{ marginBottom: 8, padding: 8, background: '#fafafa', borderRadius: 4 }}>
                  <Tag color="blue">[{c.id}]</Tag>
                  <Text strong style={{ fontSize: 12 }}>{c.doc_name}</Text>
                  <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{c.content.slice(0, 200)}...</div>
                </div>
              ))}
            </Card>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 输入区域 */}
        <div style={{ padding: '16px 48px 24px', borderTop: '1px solid #f0f0f0' }}>
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <TextArea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入您的问题，按 Enter 发送，Shift+Enter 换行"
              rows={3}
              disabled={streaming}
              style={{ borderRadius: 8 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>AI 回答将引用知识库内容</Text>
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSend}
                loading={streaming}
                disabled={!inputValue.trim()}
              >
                发送
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
