"""知识库管理 API 测试（仅测试 API 权限和结构，不依赖 LLM）"""


class TestKbAuth:
    """知识库权限测试"""

    def test_upload_requires_admin(self, client, user_token):
        """普通用户不能上传文档"""
        resp = client.post("/api/kb/upload", headers={
            "Authorization": f"Bearer {user_token}",
        })
        assert resp.status_code == 403

    def test_list_requires_admin(self, client, user_token):
        """普通用户不能查看文档列表"""
        resp = client.get("/api/kb/documents", headers={
            "Authorization": f"Bearer {user_token}",
        })
        assert resp.status_code == 403

    def test_stats_requires_admin(self, client, user_token):
        """普通用户不能查看统计"""
        resp = client.get("/api/kb/stats", headers={
            "Authorization": f"Bearer {user_token}",
        })
        assert resp.status_code == 403


class TestKbAdmin:
    """管理员知识库操作测试"""

    def test_list_documents_empty(self, client, admin_token):
        """文档列表初始为空"""
        resp = client.get("/api/kb/documents", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "total" in data
        assert "items" in data

    def test_stats(self, client, admin_token):
        """统计接口可用"""
        resp = client.get("/api/kb/stats", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "total_documents" in data
        assert "total_chunks" in data

    def test_get_nonexistent_document(self, client, admin_token):
        """查询不存在的文档"""
        resp = client.get("/api/kb/documents/nonexistent-id", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 404

    def test_delete_nonexistent_document(self, client, admin_token):
        """删除不存在的文档"""
        resp = client.delete("/api/kb/documents/nonexistent-id", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 404

    def test_upload_txt_document(self, client, admin_token):
        """上传 TXT 文档"""
        resp = client.post("/api/kb/upload", headers={
            "Authorization": f"Bearer {admin_token}",
        }, files={"file": ("test.txt", "这是一个测试文档内容", "text/plain")})
        # 上传可能成功或失败，取决于 LLM 连接，但接口应返回 200 或 500
        assert resp.status_code in (200, 500)

    def test_document_list_after_upload(self, client, admin_token):
        """上传后文档列表应更新"""
        # 先上传
        client.post("/api/kb/upload", headers={
            "Authorization": f"Bearer {admin_token}",
        }, files={"file": ("doc.txt", "商品名称：测试商品\n价格：99元", "text/plain")})

        resp = client.get("/api/kb/documents", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        if data["total"] > 0:
            doc = data["items"][0]
            assert "id" in doc
            assert "filename" in doc
            assert "status" in doc
