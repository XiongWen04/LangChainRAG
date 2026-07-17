"""用户管理服务"""
from sqlalchemy.orm import Session
from app.models.user import User


class UserService:
    def __init__(self, db: Session):
        self.db = db

    def get_user(self, user_id: str) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def update_user(self, user_id: str, email: str) -> User:
        user = self.get_user(user_id)
        if user and email:
            user.email = email
            self.db.commit()
            self.db.refresh(user)
        return user

    def list_users(self, skip: int = 0, limit: int = 20) -> tuple[list[User], int]:
        total = self.db.query(User).count()
        users = self.db.query(User).offset(skip).limit(limit).all()
        return users, total

    def toggle_user_active(self, user_id: str) -> User:
        user = self.get_user(user_id)
        if user:
            user.is_active = not user.is_active
            self.db.commit()
            self.db.refresh(user)
        return user
