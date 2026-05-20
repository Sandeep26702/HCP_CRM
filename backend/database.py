import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv() 

# .env se URL nikalna aur extra quotes hatana
raw_url = os.getenv("MYSQL_URL", "")
raw_url = raw_url.strip('"\'')

# THE MAGIC FIX: Zabardasti pymysql lagana
if raw_url.startswith("mysql://"):
    raw_url = raw_url.replace("mysql://", "mysql+pymysql://", 1)

SQLALCHEMY_DATABASE_URL = raw_url

# Terminal pe print karke check karne ke liye
print("\n" + "="*50)
print(f"DATABASE URL JO USE HO RAHA HAI: {SQLALCHEMY_DATABASE_URL}")
print("="*50 + "\n")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()