from app.db.database import engine
from app.db.base import Base
# Import all models to ensure full registry
from app.main import app
import app.modules.admissions.models

print("Migrating admissions models to PostgreSQL...")
Base.metadata.create_all(bind=engine)
print("Admissions tables created successfully in PostgreSQL!")
