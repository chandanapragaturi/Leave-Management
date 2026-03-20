#!/bin/bash
# LeaveOps EC2 Deployment Script
# Run this on your EC2 Ubuntu instance

set -e

echo "🚀 LeaveOps Deployment Script"
echo "================================"

# Update system
sudo apt-get update -y

# Install Node.js 20
echo "📦 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install nginx
echo "📦 Installing Nginx..."
sudo apt-get install -y nginx

# Install PM2 globally
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Clone repo (replace with your actual GitHub repo URL)
echo "📥 Cloning repository..."
cd /home/ubuntu
# git clone https://github.com/YOUR_USERNAME/leaveops.git
# cd leaveops

# Setup Backend
echo "⚙️  Setting up backend..."
cd backend
npm install

# Create backend .env (EDIT THESE VALUES)
cat > .env << 'EOF'
PORT=5000
MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=production
EOF

echo "⚠️  IMPORTANT: Edit backend/.env with your MongoDB URI and JWT secret!"

# Start backend with PM2
pm2 start server.js --name leaveops-api
pm2 save
pm2 startup

# Setup Frontend
echo "🎨 Building frontend..."
cd ../frontend

# Create frontend .env for production
# Replace YOUR_EC2_PUBLIC_IP with your actual EC2 public IP
EC2_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)
echo "VITE_API_URL=http://${EC2_IP}:5000/api" > .env

npm install
npm run build

# Configure Nginx
echo "⚙️  Configuring Nginx..."
sudo tee /etc/nginx/sites-available/leaveops << EOF
server {
    listen 80;
    server_name _;

    root /home/ubuntu/leaveops/frontend/dist;
    index index.html;

    # Serve Vue SPA
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # Proxy API requests to Node.js backend
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
sudo ln -sf /etc/nginx/sites-available/leaveops /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

echo ""
echo "✅ Deployment complete!"
echo "📌 Your app is running at: http://${EC2_IP}"
echo ""
echo "⚠️  NEXT STEPS:"
echo "  1. Edit backend/.env with your real MONGODB_URI and JWT_SECRET"
echo "  2. Open port 80 in your EC2 Security Group"
echo "  3. Open port 5000 if you want direct API access"
echo "  4. Run: pm2 restart leaveops-api after editing .env"
