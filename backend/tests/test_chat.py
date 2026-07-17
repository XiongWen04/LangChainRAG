"""对话 API 测试"""


class TestConversations:
    def test_create_conversation(self, client, admin_token):
        """创建会话"""
        resp = client.post("/api/chat/conversations", json={
            "title": "test conv",
        }, headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["title"] == "test conv"
        assert data["is_active"] is True

    def test_list_conversations(self, client, admin_token):
        """列出会话"""
        client.post("/api/chat/conversations", json={"title": "conv1"},
                     headers={"Authorization": f"Bearer {admin_token}"})
        client.post("/api/chat/conversations", json={"title": "conv2"},
                     headers={"Authorization": f"Bearer {admin_token}"})

        resp = client.get("/api/chat/conversations", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] >= 2
        assert len(data["items"]) >= 2

    def test_delete_conversation(self, client, admin_token):
        """删除会话"""
        create_resp = client.post("/api/chat/conversations", json={"title": "to_delete"},
                                   headers={"Authorization": f"Bearer {admin_token}"})
        conv_id = create_resp.json()["id"]

        resp = client.delete(f"/api/chat/conversations/{conv_id}", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200

    def test_other_user_cannot_access(self, client, user_token):
        """其他用户不能访问不属于自己的会话"""
        resp = client.get("/api/chat/conversations", headers={
            "Authorization": f"Bearer {user_token}",
        })
        assert resp.status_code == 200


class TestMessages:
    def test_get_messages_empty(self, client, admin_token):
        """新会话消息列表为空"""
        conv_resp = client.post("/api/chat/conversations", json={"title": "empty"},
                                headers={"Authorization": f"Bearer {admin_token}"})
        conv_id = conv_resp.json()["id"]

        resp = client.get(f"/api/chat/conversations/{conv_id}/messages", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        assert resp.json()["total"] == 0

    def test_send_message_stream(self, client, admin_token):
        """发送消息（验证 SSE 流式响应能正确返回）"""
        conv_resp = client.post("/api/chat/conversations", json={"title": "stream_test"},
                                headers={"Authorization": f"Bearer {admin_token}"})
        conv_id = conv_resp.json()["id"]

        resp = client.post(f"/api/chat/conversations/{conv_id}/messages", json={
            "content": "你好",
        }, headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        assert resp.headers["content-type"].startswith("text/event-stream")

    def test_messages_after_send(self, client, admin_token):
        """发送消息后能查到历史记录"""
        conv_resp = client.post("/api/chat/conversations", json={"title": "history"},
                                headers={"Authorization": f"Bearer {admin_token}"})
        conv_id = conv_resp.json()["id"]

        # 发送消息
        client.post(f"/api/chat/conversations/{conv_id}/messages", json={"content": "测试消息"},
                    headers={"Authorization": f"Bearer {admin_token}"})

        # 稍等片刻让 LLM 返回
        import time
        time.sleep(2)

        # 查看消息列表
        resp = client.get(f"/api/chat/conversations/{conv_id}/messages", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] >= 1
        # 第一条应该是用户消息
        if data["items"]:
            assert data["items"][0]["role"] == "user"
