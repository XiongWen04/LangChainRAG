import { useEffect, useState } from 'react';
import { Table, Button, Upload, Tag, message, Statistic, Card, Row, Col, Popconfirm, Modal, List, Typography } from 'antd';
import { UploadOutlined, ReloadOutlined, FileTextOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';
import { kbApi, type DocumentInfo, type KbStats } from '../api/kb';

const { Text } = Typography;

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
      message.success(`"${file.name}" 上传成功`);
      fetchDocs();
      fetchStats();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '上传失败');
    } finally {
      setUploading(false);
    }
    return false; // 阻止默认上传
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

  const columns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
      render: (name: string, record: DocumentInfo) => (
        <Button type="link" onClick={() => setPreviewDoc(record)}>
          <FileTextOutlined /> {name}
        </Button>
      ),
    },
    { title: '类型', dataIndex: 'doc_type', key: 'doc_type', width: 80 },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      width: 100,
      render: (size: number) => {
        if (size > 1024 * 1024) return (size / 1024 / 1024).toFixed(1) + ' MB';
        if (size > 1024) return (size / 1024).toFixed(1) + ' KB';
        return size + ' B';
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const colors: Record<string, string> = { ready: 'green', processing: 'blue', failed: 'red' };
        const labels: Record<string, string> = { ready: '就绪', processing: '处理中', failed: '失败' };
        return <Tag color={colors[status] || 'default'}>{labels[status] || status}</Tag>;
      },
    },
    { title: '分块数', dataIndex: 'chunk_count', key: 'chunk_count', width: 80 },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (t: string) => new Date(t).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: DocumentInfo) => (
        <Popconfirm title="确定删除此文档？" onConfirm={() => handleDelete(record.id)}>
          <Button type="link" danger>删除</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* 统计卡片 */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}><Card><Statistic title="文档总数" value={stats.total_documents} prefix={<FileTextOutlined />} /></Card></Col>
          <Col span={6}><Card><Statistic title="就绪" value={stats.ready_documents} valueStyle={{ color: '#3f8600' }} /></Card></Col>
          <Col span={6}><Card><Statistic title="处理中" value={stats.processing_documents} valueStyle={{ color: '#1677ff' }} /></Card></Col>
          <Col span={6}><Card><Statistic title="总片段数" value={stats.total_chunks} /></Card></Col>
        </Row>
      )}

      {/* 操作栏 */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <Upload beforeUpload={handleUpload} showUploadList={false} accept=".pdf,.docx,.md,.txt,.csv,.html">
          <Button type="primary" icon={<UploadOutlined />} loading={uploading}>
            上传文档
          </Button>
        </Upload>
        <Button icon={<ReloadOutlined />} onClick={() => { fetchDocs(); fetchStats(); }}>
          刷新
        </Button>
      </div>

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
        }}
      />

      {/* 预览弹窗 */}
      <Modal
        title={previewDoc?.filename}
        open={!!previewDoc}
        onCancel={() => setPreviewDoc(null)}
        footer={null}
        width={700}
      >
        {previewDoc && (
          <div>
            <p><Text strong>类型：</Text>{previewDoc.doc_type}</p>
            <p><Text strong>大小：</Text>{(previewDoc.size / 1024).toFixed(1)} KB</p>
            <p><Text strong>状态：</Text>{previewDoc.status}</p>
            <p><Text strong>分块数：</Text>{previewDoc.chunk_count}</p>
            <p><Text strong>上传时间：</Text>{new Date(previewDoc.created_at).toLocaleString()}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
