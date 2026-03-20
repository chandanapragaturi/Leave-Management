# 🛰️ LeaveOps — Mission Leave Control System

> A sleek, terminal-themed leave management system where employees submit "mission leave requests" and employers act as "mission commanders" who approve or reject them.

**Unique Concept:** Every leave request is framed as a mission debrief. The UI uses a green-on-black terminal/command-center aesthetic with radar-style animations, making it distinctive and memorable.

---

## ✨ Features

### Employee
- Register & log in
- Apply for leave (type, dates, reason) with overlap detection
- View all personal requests with status (Pending / Approved / Rejected)
- Filter by status, paginate results
- Cancel a pending leave request

### Employer
- Register & log in
- View all employee leave requests with filters
- Approve or reject with an optional review note
- Dashboard with live stats (pending, approved, rejected counts)

### Technical Highlights
- **JWT Authentication** with 7-day tokens
- **Role-Based Access Control** (Employee vs Employer routes)
- **Input Validation** on both frontend and backend
- **Overlap Detection** — prevents duplicate/overlapping leaves
- **Pagination** on all list views
- **Environment Variables** for all secrets

---

## 🧰 Tech Stack

| Layer      | Technology                     |
|------------|-------------------------------|
| Frontend   | Vue.js 3 (Composition API), Tailwind CSS, Vite |
| Backend    | Node.js, Express.js            |
| Database   | MongoDB Atlas                  |
| Auth       | JWT (jsonwebtoken + bcryptjs)  |
| Deployment | AWS EC2 + Nginx + PM2          |

---

## 📁 Folder Structure

```
leaveops/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (employee/employer)
│   │   └── Leave.js         # Leave schema with status tracking
│   ├── middleware/
│   │   └── auth.js          # JWT verification + role guard
│   ├── routes/
│   │   ├── auth.js          # /register, /login, /me
│   │   ├── leaves.js        # CRUD + review endpoints
│   │   └── users.js         # Employee listing
│   ├── server.js            # Express app entry point
│   ├── .env.example         # Environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/main.css  # Global Tailwind + custom styles
│   │   ├── components/      # NavBar, StatusBadge, StatCard, NavLink
│   │   ├── views/           # Login, Register, Dashboard, Apply, MyLeaves, Manage
│   │   ├── store/auth.js    # Pinia auth store
│   │   ├── router/index.js  # Vue Router with route guards
│   │   ├── api.js           # Axios instance with interceptors
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── deploy.sh                # EC2 automated deployment script
└── README.md
```

---

## 🔑 API Endpoints

### Auth
| Method | Route              | Access  | Description          |
|--------|--------------------|---------|----------------------|
| POST   | /api/auth/register | Public  | Register user        |
| POST   | /api/auth/login    | Public  | Login & get JWT      |
| GET    | /api/auth/me       | Private | Get current user     |

### Leaves
| Method | Route                     | Access   | Description                        |
|--------|---------------------------|----------|------------------------------------|
| POST   | /api/leaves               | Employee | Apply for leave                    |
| GET    | /api/leaves/my            | Employee | Get own leave requests             |
| GET    | /api/leaves               | Employer | Get all employee leave requests    |
| GET    | /api/leaves/stats         | Employer | Get leave count statistics         |
| PATCH  | /api/leaves/:id/review    | Employer | Approve or reject a leave request  |
| DELETE | /api/leaves/:id           | Employee | Cancel a pending leave request     |

### Users
| Method | Route               | Access   | Description           |
|--------|---------------------|----------|-----------------------|
| GET    | /api/users/employees | Employer | List all employees   |

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- A MongoDB Atlas account (free tier is fine)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/leaveops.git
cd leaveops
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev       # Starts on http://localhost:5000
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# Edit VITE_API_URL if your backend isn't on localhost:5000
npm run dev       # Starts on http://localhost:3000
```

---

## 🚀 AWS EC2 Deployment

### Step 1: Launch EC2 Instance
1. Go to AWS Console → EC2 → Launch Instance
2. Choose **Ubuntu 22.04 LTS** (free tier eligible)
3. Instance type: **t2.micro**
4. Key pair: create or use existing `.pem` key
5. Security Group — open these inbound ports:
   - **22** (SSH)
   - **80** (HTTP — for Nginx)
   - **5000** (optional — direct API access)

### Step 2: Connect and Deploy
```bash
# SSH into your instance
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Upload project (or git clone)
scp -i your-key.pem -r ./leaveops ubuntu@YOUR_EC2_IP:/home/ubuntu/

# Run deploy script
cd /home/ubuntu/leaveops
chmod +x deploy.sh
./deploy.sh
```

### Step 3: Configure secrets
```bash
nano backend/.env
# Set MONGODB_URI and JWT_SECRET
pm2 restart leaveops-api
```

### Step 4: Access app
Open `http://YOUR_EC2_PUBLIC_IP` in your browser.

### Deployment Topology
```
User Browser
     │
     ▼
  Nginx (port 80)
  ┌─────────────────────────────┐
  │  Static Files (Vue dist/)   │  ← serves frontend
  │  /api → proxy localhost:5000│  ← proxies API calls
  └─────────────────────────────┘
          │
          ▼
  Node.js / Express (PM2)
  port 5000
          │
          ▼
  MongoDB Atlas (cloud)
```

---

## 🌱 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/leaveops
JWT_SECRET=your_super_secret_key
NODE_ENV=production
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://YOUR_EC2_IP/api
```

---

## 👤 Test Credentials (after seeding manually)

Register two accounts:
- **Employee:** role = `employee`
- **Employer:** role = `employer`

---

*Built with Vue 3 + Node.js + MongoDB Atlas. Deployed on AWS EC2.*
