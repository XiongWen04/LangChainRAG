import { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Upload,
  Tag,
  message,
  Statistic,
  Card,
  Row,
  Col,
  Popconfirm,
  Modal,
  Typography,
  Space,
  Tooltip,
  Empty,
} from 'antd';
import {
  UploadOutlined,
  ReloadOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileMarkdownOutlined,
  FileOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { kbApi, type DocumentInfo, type KbStats } from '../api/kb';

const { Text, Title } = Typography;

// 文件类型图标映射
const typeIcons: Record<string, React.ReactNode> = {
  pdf: <FilePdfOutlined style={{ color: '#ff4d4f' }} />,
  docx: <FileWordOutlined style={{ color: '#1677ff' }} />,
  doc: <FileWordOutlined style={{ color: '#1677ff' }} />,
  md: <FileMarkdownOutlined style={{ color: '#6366f1' }} />,
  txt: <FileTextOutlined style={{ color: '#52c41a' }} />,
};

const getFileIcon = (type: string) => typeIcons[type] || <FileOutlined style={{ color: 'rgba(0,0,0,0.35)' }} />;

export function KbManagePage() {
  const [docs, setDocs] = useState<DocumentInfo[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<KbStats | null>(null);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [previewDoc, setPreviewDoc] = useState<DocumentInfo | null>(null);

  const fetchDocs = async (p = page) => {
    setLoading(true);
    try {
      const res = await kbApi.list({ skip: (p - 1) * 20, limit: 20 });
      setDocs(res.data.items);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await kbApi.stats();
      setStats(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchDocs();
    fetchStats();
  }, []);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      await kbApi.upload(file);
      message.success(`「${file.name}」上传成功`);
      fetchDocs();
      fetchStats();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '上传失败');
    } finally {
      setUploading(false);
    }
    return false;
  };

  const handleDelete = async (id: string) => {
    try {
      await kbApi.delete(id);
      message.success('删除成功');
      fetchDocs();
      fetchStats();
    } catch {
      message.error('删除失败');
    }
  };

  const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
    ready: { color: 'green', icon: <CheckCircleOutlined />, label: '就绪' },
    processing: { color: 'processing', icon: <SyncOutlined spin />, label: '处理中' },
    failed: { color: 'error', icon: <CloseCircleOutlined />, label: '失败' },
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
      render: (name: string, record: DocumentInfo) => {
        const ext = record.doc_type || name.split('.').pop() || '';
        return (
          <Space>
            {getFileIcon(ext)}
            <Button
              type="link"
              onClick={() => setPreviewDoc(record)}
              style={{ padding: 0, fontSize: 13, fontWeight: 500 }}
            >
              {name}
            </Button>
          </Space>
        );
      },
    },
    {
      title: '类型',
      dataIndex: 'doc_type',
      key: 'doc_type',
      width: 80,
      render: (t: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 11 }}>{t?.toUpperCase()}</Tag>
      ),
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      width: 100,
      render: (size: number) => (
        <Text style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)' }}>
          {formatSize(size)}
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const cfg = statusConfig[status] || { color: 'default', icon: null, label: status };
        return (
          <Tag color={cfg.color} style={{ borderRadius: 4, fontSize: 11 }}>
            <Space size={4}>
              {cfg.icon}
              {cfg.label}
            </Space>
          </Tag>
        );
      },
    },
    {
      title: '分块数',
      dataIndex: 'chunk_count',
      key: 'chunk_count',
      width: 80,
      render: (v: number) => (
        <Text style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)' }}>
          {v ?? '-'}
        </Text>
      ),
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (t: string) => (
        <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
          {new Date(t).toLocaleString('zh-CN')}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: DocumentInfo) => (
        <Space size={4}>
          <Tooltip title="查看详情">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => setPreviewDoc(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定删除此文档？"
            description="删除后关联的向量数据也将移除"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="删除">
              <Button type="text" size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* 统计卡片 */}
      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={12} md={6}>
            <Card className="stat-card" styles={{ body: { padding: 20 } }}>
              <div className="stat-card-icon" style={{ background: 'rgba(22, 119, 255, 0.1)' }}>
                <FileTextOutlined style={{ color: '#1677ff' }} />
              </div>
              <Statistic
                title={<span style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)' }}>文档总数</span>}
                value={stats.total_documents}
                valueStyle={{ fontSize: 28, fontWeight: 600 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6}>
            <Card className="stat-card" styles={{ body: { padding: 20 } }}>
              <div className="stat-card-icon" style={{ background: 'rgba(82, 196, 26, 0.1)' }}>
                <CheckCircleOutlined style={{ color: '#52c41a' }} />
              </div>
              <Statistic
                title={<span style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)' }}>就绪</span>}
                value={stats.ready_documents}
                valueStyle={{ fontSize: 28, fontWeight: 600, color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6}>
            <Card className="stat-card" styles={{ body: { padding: 20 } }}>
              <div className="stat-card-icon" style={{ background: 'rgba(22, 119, 255, 0.1)' }}>
                <SyncOutlined style={{ color: '#1677ff' }} />
              </div>
              <Statistic
                title={<span style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)' }}>处理中</span>}
                value={stats.processing_documents}
                valueStyle={{ fontSize: 28, fontWeight: 600, color: '#1677ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6}>
            <Card className="stat-card" styles={{ body: { padding: 20 } }}>
              <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
                <DatabaseOutlined style={{ color: '#6366f1' }} />
              </div>
              <Statistic
                title={<span style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)' }}>总片段数</span>}
                value={stats.total_chunks}
                valueStyle={{ fontSize: 28, fontWeight: 600, color: '#6366f1' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 操作栏 */}
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Title level={5} style={{ margin: 0, fontWeight: 600 }}>
          文档列表
        </Title>
        <Space>
          <Tooltip title="刷新数据">
            <Button
              icon={<ReloadOutlined />}
              onClick={() => { fetchDocs(); fetchStats(); }}
              style={{ borderRadius: 8 }}
            >
              刷新
            </Button>
          </Tooltip>
          <Upload
            beforeUpload={handleUpload}
            showUploadList={false}
            accept=".pdf,.docx,.doc,.md,.txt,.csv,.html,.htm"
          >
            <Button
              type="primary"
              icon={<UploadOutlined />}
              loading={uploading}
              style={{
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(22, 119, 255, 0.25)',
              }}
            >
              上传文档
            </Button>
          </Upload>
        </Space>
      </div>

      {/* 表格 */}
      <Card
        styles={{ body: { padding: 0 } }}
        style={{
          borderRadius: 12,
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          border: '1px solid rgba(0,0,0,0.06)',
        }}
      >
        <Table
          dataSource={docs}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            total,
            pageSize: 20,
            onChange: (p) => { setPage(p); fetchDocs(p); },
            showSizeChanger: false,
            showTotal: (t) => `共 ${t} 条`,
            style: { margin: '0 16px' },
          }}
          locale={{
            emptyText: (
              <Empty
                description="暂无文档"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                style={{ padding: 40 }}
              />
            ),
          }}
          style={{ fontSize: 13 }}
        />
      </Card>

      {/* 预览弹窗 */}
      <Modal
        className="doc-preview-modal"
        title={
          <Space>
            {previewDoc && getFileIcon(previewDoc.doc_type || '')}
            <span>{previewDoc?.filename}</span>
          </Space>
        }
        open={!!previewDoc}
        onCancel={() => setPreviewDoc(null)}
        footer={null}
        width={560}
        destroyOnClose
      >
        {previewDoc && (
          <div style={{ padding: '8px 0' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
              }}
            >
              <div>
                <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'block', marginBottom: 4 }}>
                  文件类型
                </Text>
                <Tag style={{ borderRadius: 4 }}>{previewDoc.doc_type?.toUpperCase()}</Tag>
              </div>
              <div>
                <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'block', marginBottom: 4 }}>
                  文件大小
                </Text>
                <Text style={{ fontWeight: 500 }}>{formatSize(previewDoc.size)}</Text>
              </div>
              <div>
                <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'block', marginBottom: 4 }}>
                  处理状态
                </Text>
                {(() => {
                  const cfg = statusConfig[previewDoc.status] || { color: 'default', icon: null, label: previewDoc.status };
                  return <Tag color={cfg.color} style={{ borderRadius: 4 }}>{cfg.label}</Tag>;
                })()}
              </div>
              <div>
                <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'block', marginBottom: 4 }}>
                  分块数量
                </Text>
                <Text style={{ fontWeight: 500 }}>{previewDoc.chunk_count ?? '-'}</Text>
              </div>
              <div>
                <Text style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)', display: 'block', marginBottom: 4 }}>
                  上传时间
                </Text>
                <Text style={{ fontWeight: 500 }}>{new Date(previewDoc.created_at).toLocaleString('zh-CN')}</Text>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function formatSize(size: number): string {
  if (size > 1024 * 1024) return (size / 1024 / 1024).toFixed(1) + ' MB';
  if (size > 1024) return (size / 1024).toFixed(1) + ' KB';
  return size + ' B';
}
