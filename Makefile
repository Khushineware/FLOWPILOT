.PHONY: front back start install

front:
	cd frontend && npm run dev

back:
	cd backend && ./venv/bin/python -m uvicorn main:app --reload --port 8000

start:
	@echo "Starting FlowPilot Platform..."
	@trap 'kill %1; kill %2' SIGINT; \
	make back & \
	make front & \
	wait

install:
	@echo "Installing FlowPilot Dependencies..."
	@echo "1. Setting up Python backend..."
	cd backend && python3 -m venv venv && ./venv/bin/pip install -r requirements.txt
	@echo "2. Setting up Node.js frontend..."
	cd frontend && npm install
	@echo "✅ Installation Complete! Run 'make start' to launch."
