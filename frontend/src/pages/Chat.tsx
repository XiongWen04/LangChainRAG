import { useEffect, useRef, useState } from 'react';
import { Input, Button, Typography, Spin, Tag, Avatar, Tooltip } from 'antd';
import {
  SendOutlined,
  PlusOutlined,
  DeleteOutlined,
  MessageOutlined,
  FileTextOutlined,
  RobotOutlined,
  UserOutlined,
  WechatOutlined,
} from '@ant-design/icons';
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
  const inputRef = useRef<any>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const handleSend = async () => {
    const content = inputValue.trim();
    if (!content || streaming) return;

    if (!currentConvId) {
      const conv = await createConversation();
      await selectConversation(conv.id);
    }

    setInputValue('');
    await sendMessage(content);
  };

  const handleNewChat = async () => {
    const conv = await createConversation();
    await selectConversation(conv.id);
    inputRef.current?.focus?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ---- 渲染单条消息 ----
  const renderMessage = (msg: any) => {
    const isUser = msg.role === 'user';
    return (
      <div
        key={msg.id}
        className="message-enter"
        style={{
          display: 'flex',
          gap: 12,
          marginBottom: 24,
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          maxWidth: 820,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        {/* AI 头像 - 左侧 */}
        {!isUser && (
          <Avatar
            size={36}
            icon={<RobotOutlined />}
            style={{
              backgroundColor: '#1677ff',
              flexShrink: 0,
              marginTop: 4,
              boxShadow: '0 2px 6px rgba(22, 119, 255, 0.3)',
            }}
          />
        )}

        <div style={{ maxWidth: '75%', minWidth: 0 }}>
          {/* 消息气泡 */}
          <div
            style={{
              padding: isUser ? '10px 18px' : '16px 20px',
              borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
              background: isUser
                ? 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)'
                : '#ffffff',
              color: isUser ? '#fff' : 'rgba(0,0,0,0.88)',
              border: isUser ? 'none' : '1px solid rgba(0,0,0,0.06)',
              boxShadow: isUser
                ? '0 4px 12px rgba(22, 119, 255, 0.25)'
                : '0 1px 4px rgba(0,0,0,0.04)',
              fontSize: 14,
              lineHeight: 1.7,
              wordBreak: 'break-word',
            }}
          >
            {isUser ? (
              <Text style={{ color: '#fff', whiteSpace: 'pre-wrap', fontSize: 14 }}>
                {msg.content}
              </Text>
            ) : (
              <div className="markdown-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                {streaming && msg.id === messages[messages.length - 1]?.id && (
                  <span className="streaming-cursor" />
                )}
              </div>
            )}
          </div>

          {/* 消息时间 */}
          <div
            style={{
              textAlign: isUser ? 'right' : 'left',
              marginTop: 4,
              padding: isUser ? '0 4px' : '0 4px',
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: isUser ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.35)',
              }}
            >
              {msg.created_at ? new Date(msg.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''}
            </Text>
          </div>

          {/* 引用展示 */}
          {!isUser && msg.citations && msg.citations !== '[]' && msg.citations !== 'null' && (
            <div style={{ marginTop: 8, paddingLeft: 4 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(() => {
                  try {
                    const cites = JSON.parse(msg.citations || '[]');
                    return cites.map((c: any) => (
                      <Tooltip key={c.id} title={c.doc_name || '引用来源'}>
                        <Tag
                          color="blue"
                          style={{
                            cursor: 'pointer',
                            fontSize: 11,
                            padding: '0 8px',
                            borderRadius: 4,
                            lineHeight: '22px',
                          }}
                        >
                          <FileTextOutlined style={{ marginRight: 4 }} />
                          [{c.id}] {c.doc_name?.slice(0, 16)}
                        </Tag>
                      </Tooltip>
                    ));
                  } catch {
                    return null;
                  }
                })()}
              </div>
            </div>
          )}
        </div>

        {/* 用户头像 - 右侧 */}
        {isUser && (
          <Avatar
            size={36}
            icon={<UserOutlined />}
            style={{
              backgroundColor: '#0958d9',
              flexShrink: 0,
              marginTop: 4,
              boxShadow: '0 2px 6px rgba(22, 119, 255, 0.3)',
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)', background: '#f5f7fa' }}>
      {/* ===== 左侧会话列表 ===== */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          background: '#fff',
          borderRight: '1px solid rgba(0,0,0,0.06)',
        }}
      >
        {/* 新建对话按钮 */}
        <div style={{ padding: 16, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            block
            onClick={handleNewChat}
            style={{
              height: 42,
              borderRadius: 10,
              fontWeight: 500,
              fontSize: 14,
              boxShadow: '0 2px 8px rgba(22, 119, 255, 0.2)',
            }}
          >
            新建对话
          </Button>
        </div>

        {/* 会话列表 */}
        <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
          {conversations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px' }}>
              <MessageOutlined style={{ fontSize: 32, color: 'rgba(0,0,0,0.15)', marginBottom: 12 }} />
              <Text style={{ color: 'rgba(0,0,0,0.35)', fontSize: 13, display: 'block' }}>
                暂无对话
              </Text>
              <Text style={{ color: 'rgba(0,0,0,0.25)', fontSize: 12 }}>
                点击上方按钮开始新对话
              </Text>
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = conv.id === currentConvId;
              return (
                <div
                  key={conv.id}
                  className={`conv-item ${isActive ? 'conv-item-active' : ''}`}
                  onClick={() => selectConversation(conv.id)}
                  style={{
                    cursor: 'pointer',
                    padding: '12px 16px',
                    margin: '2px 8px',
                    borderRadius: 8,
                    background: isActive ? 'rgba(22, 119, 255, 0.08)' : 'transparent',
                    borderLeft: isActive ? '3px solid #1677ff' : '3px solid transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <WechatOutlined
                      style={{
                        fontSize: 16,
                        color: isActive ? '#1677ff' : 'rgba(0,0,0,0.25)',
                        marginTop: 2,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        ellipsis
                        style={{
                          fontSize: 13,
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? '#1677ff' : 'rgba(0,0,0,0.88)',
                          display: 'block',
                          marginBottom: 2,
                        }}
                      >
                        {conv.title || '新对话'}
                      </Text>
                      <Text style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)' }}>
                        {new Date(conv.updated_at || conv.created_at).toLocaleDateString('zh-CN')}
                      </Text>
                    </div>
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id);
                      }}
                      style={{
                        opacity: 0,
                        flexShrink: 0,
                        width: 28,
                        height: 28,
                        minWidth: 28,
                        transition: 'opacity 0.2s',
                      }}
                      className="conv-delete-btn"
                      onMouseEnter={(e) => {
                        (e.currentTarget.parentElement?.querySelector('.conv-delete-btn') as HTMLElement)?.style.setProperty('opacity', '1');
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <style>{`
          .conv-item:hover .conv-delete-btn {
            opacity: 1 !important;
          }
        `}</style>
      </div>

      {/* ===== 主对话区域 ===== */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* 消息列表 */}
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            padding: '24px 32px',
            position: 'relative',
          }}
        >
          {/* 空状态 */}
          {messages.length === 0 && !streaming && (
            <div className="empty-state" style={{ paddingTop: '15vh' }}>
              <div className="empty-state-icon">
                <RobotOutlined style={{ color: '#1677ff' }} />
              </div>
              <Title level={3} style={{ color: 'rgba(0,0,0,0.45)', fontWeight: 500, marginBottom: 8 }}>
                开始对话
              </Title>
              <Text style={{ color: 'rgba(0,0,0,0.35)', fontSize: 14, marginBottom: 24, textAlign: 'center', maxWidth: 360 }}>
                向知识库提问，获取基于商品数据的智能问答回复，回答将引用相关文档来源
              </Text>
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  maxWidth: 480,
                }}
              >
                {[
                  '展示知识库文档列表',
                  '有哪些商品分类？',
                  '最近有哪些新商品入库？',
                ].map((q) => (
                  <Button
                    key={q}
                    size="small"
                    style={{
                      borderRadius: 20,
                      borderColor: 'rgba(0,0,0,0.1)',
                      color: 'rgba(0,0,0,0.55)',
                      fontSize: 12,
                    }}
                    onClick={() => {
                      setInputValue(q);
                      inputRef.current?.focus?.();
                    }}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* 消息列表 */}
          {messages.map(renderMessage)}

          {/* 当前会话全局引用面板 */}
          {citations.length > 0 && !streaming && messages.length > 0 && (
            <div
              style={{
                maxWidth: 820,
                margin: '24px auto',
                padding: '16px 20px',
                background: '#fff',
                borderRadius: 12,
                border: '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <FileTextOutlined style={{ color: '#1677ff', fontSize: 16 }} />
                <Text strong style={{ fontSize: 13 }}>
                  引用来源 ({citations.length})
                </Text>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {citations.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      padding: '10px 12px',
                      background: '#f7f8fa',
                      borderRadius: 8,
                      border: '1px solid rgba(0,0,0,0.04)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <Tag
                        color="blue"
                        style={{ fontSize: 10, lineHeight: '18px', padding: '0 6px', borderRadius: 3, margin: 0 }}
                      >
                        [{c.id}]
                      </Tag>
                      <Text strong style={{ fontSize: 12, color: 'rgba(0,0,0,0.65)' }}>
                        {c.doc_name}
                      </Text>
                    </div>
                    <Text
                      style={{
                        fontSize: 12,
                        color: 'rgba(0,0,0,0.45)',
                        lineHeight: 1.6,
                        display: 'block',
                      }}
                    >
                      {c.content?.slice(0, 200)}
                      {(c.content?.length || 0) > 200 ? '...' : ''}
                    </Text>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 加载中 */}
          {streaming && messages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '20vh 0' }}>
              <Spin size="large" />
              <div style={{ marginTop: 16 }}>
                <Text style={{ color: 'rgba(0,0,0,0.35)' }}>AI 正在思考...</Text>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ===== 输入区域 ===== */}
        <div className="chat-input-area" style={{ padding: '16px 32px 24px' }}>
          <div style={{ maxWidth: 820, margin: '0 auto' }}>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-end',
              }}
            >
              <TextArea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入您的问题，按 Enter 发送，Shift+Enter 换行"
                rows={1}
                autoSize={{ minRows: 1, maxRows: 6 }}
                disabled={streaming}
                className="chat-input-textarea"
                style={{ flex: 1 }}
              />
              <Tooltip title="发送">
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={handleSend}
                  loading={streaming}
                  disabled={!inputValue.trim()}
                  style={{
                    height: 44,
                    width: 44,
                    borderRadius: 12,
                    flexShrink: 0,
                    boxShadow: !streaming && inputValue.trim() ? '0 4px 12px rgba(22, 119, 255, 0.35)' : undefined,
                  }}
                />
              </Tooltip>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 8,
                paddingLeft: 4,
              }}
            >
              <Text style={{ fontSize: 11, color: 'rgba(0,0,0,0.3)' }}>
                AI 回答将引用知识库内容作为参考
              </Text>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
