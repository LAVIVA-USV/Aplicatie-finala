from pathlib import Path
import os
import sys

root = Path(__file__).resolve().parent
local_python = root / 'backend/.venv/bin/python'
existing_python = root.parent / 'backend/.venv/bin/python'
python = next((str(path) for path in (local_python, existing_python) if path.exists()), sys.executable)
os.chdir(root / 'backend')
os.execv(python, [python, '-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'])
