"""用户认证与权限测试"""


class TestRegister:
    def test_register_success(self, client):
        """注册成功"""
        resp = client.post("/api/auth/register", json={
            "username": "newuser",
            "password": "newpass123",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["username"] == "newuser"

    def test_register_duplicate(self, client):
        """重复注册失败"""
        resp = client.post("/api/auth/register", json={
            "username": "admin",
            "password": "anypass",
        })
        assert resp.status_code == 400
        assert "已存在" in resp.json()["detail"]

    def test_register_short_password(self, client):
        """密码太短"""
        resp = client.post("/api/auth/register", json={
            "username": "user1",
            "password": "123",
        })
        assert resp.status_code == 422  # Pydantic 校验失败


class TestLogin:
    def test_login_success(self, client):
        """登录成功"""
        resp = client.post("/api/auth/login", json={
            "username": "admin",
            "password": "123456",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data
        assert "refresh_token" in data

    def test_login_wrong_password(self, client):
        """密码错误"""
        resp = client.post("/api/auth/login", json={
            "username": "admin",
            "password": "wrong",
        })
        assert resp.status_code == 401

    def test_login_nonexist_user(self, client):
        """用户不存在"""
        resp = client.post("/api/auth/login", json={
            "username": "nobody",
            "password": "pass123",
        })
        assert resp.status_code == 401


class TestTokenRefresh:
    def test_refresh_success(self, client):
        """刷新 token 成功"""
        login_resp = client.post("/api/auth/login", json={
            "username": "admin", "password": "123456",
        })
        refresh_token = login_resp.json()["refresh_token"]

        resp = client.post("/api/auth/refresh", json={
            "refresh_token": refresh_token,
        })
        assert resp.status_code == 200
        assert "access_token" in resp.json()

    def test_refresh_invalid(self, client):
        """无效的 refresh token"""
        resp = client.post("/api/auth/refresh", json={
            "refresh_token": "invalid_token",
        })
        assert resp.status_code == 401


class TestChangePassword:
    def test_change_password_success(self, client, user_token):
        """修改密码成功"""
        # 先注册一个用户
        client.post("/api/auth/register", json={
            "username": "changepwd_user",
            "password": "oldpass123",
        })
        login_resp = client.post("/api/auth/login", json={
            "username": "changepwd_user", "password": "oldpass123",
        })
        token = login_resp.json()["access_token"]

        resp = client.post("/api/auth/change-password", json={
            "old_password": "oldpass123",
            "new_password": "newpass456",
        }, headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 200

        # 用新密码登录
        login_resp = client.post("/api/auth/login", json={
            "username": "changepwd_user", "password": "newpass456",
        })
        assert login_resp.status_code == 200

    def test_change_password_wrong_old(self, client, admin_token):
        """旧密码错误"""
        resp = client.post("/api/auth/change-password", json={
            "old_password": "wrong_old",
            "new_password": "newpass456",
        }, headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 400


class TestUserInfo:
    def test_get_me(self, client, admin_token):
        """获取当前用户信息"""
        resp = client.get("/api/users/me", headers={
            "Authorization": f"Bearer {admin_token}",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["username"] == "admin"
        assert data["role"] == "admin"

    def test_unauthorized_access(self, client):
        """未登录无法访问"""
        resp = client.get("/api/users/me")
        assert resp.status_code == 401
