import os, sys
os.chdir(os.path.join(os.path.dirname(__file__)))
sys.path.insert(0, '.')
import uvicorn
from app.main import app
uvicorn.run(app, host='0.0.0.0', port=8000)
