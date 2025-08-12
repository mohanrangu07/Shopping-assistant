from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    
    # Relationship to shopping lists
    shopping_lists = db.relationship('ShoppingList', backref='user', lazy=True, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f'<User {self.username}>'

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email
        }

class ShoppingList(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    list_name = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    
    # Relationship to list items
    items = db.relationship('ListItem', backref='shopping_list', lazy=True, cascade='all, delete-orphan')

    def __repr__(self):
        return f'<ShoppingList {self.list_name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'list_name': self.list_name,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'items': [item.to_dict() for item in self.items]
        }

class ListItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    list_id = db.Column(db.Integer, db.ForeignKey('shopping_list.id'), nullable=False)
    item_name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(50), default='suggested')  # suggested, added, deleted
    price = db.Column(db.Float)
    url = db.Column(db.String(500))

    def __repr__(self):
        return f'<ListItem {self.item_name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'list_id': self.list_id,
            'item_name': self.item_name,
            'description': self.description,
            'status': self.status,
            'price': self.price,
            'url': self.url
        }
