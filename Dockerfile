# Dockerfile
FROM python:3.10-slim

# Set working directory
WORKDIR /app

# Copy dependencies
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the full backend and related folders
COPY backend/ ./backend/
COPY database/ ./database/
COPY config/ ./config/
COPY backend/swagger.yaml ./backend/swagger.yaml

# Set environment variables
ENV FLASK_APP=backend/app.py
ENV FLASK_RUN_HOST=0.0.0.0
ENV FLASK_ENV=development

# Expose port
EXPOSE 5000

# Run Flask app
CMD ["python", "-m", "flask", "run"]

