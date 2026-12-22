# 🍊 CampusPulse — Your Campus Food Ecosystem

**Discover food. Connect with friends. Order smarter.**

CampusPulse is a student-focused food discovery and group ordering platform built for **Swiggy Food for Thought 2.0**. It aims to improve how college students discover restaurants, explore menus, find affordable food options and coordinate food experiences on campus.

Powered by **Swiggy MCP integration**, CampusPulse connects students with live restaurant discovery, menus and cart functionality through an intuitive web experience.

<p align="center">
  <a href="https://campus-pulse-q04a1ho6i-subhrank-priyas-projects.vercel.app/">
    <strong>🚀 Live Demo</strong>
  </a>
  &nbsp; • &nbsp;
  <a href="https://campuspulse-api-m9rj.onrender.com/docs">
    <strong>Backend API Docs</strong>
  </a>
</p>

---

## 🌟 Project Overview

College students frequently face challenges when discovering affordable food, exploring restaurant options and coordinating food orders with friends.

CampusPulse addresses these opportunities by bringing food discovery and ordering experiences into a campus-focused platform.

The platform integrates Swiggy's available MCP capabilities to provide a connected restaurant discovery and menu experience.

## ✨ Key Features

### 🍽️ Restaurant Discovery
- Discover restaurants using live Swiggy data.
- Search restaurants by name or cuisine.
- View restaurant information, ratings and delivery details.
- Browse restaurants based on saved delivery addresses.

### 📋 Live Restaurant Menus
- Fetch restaurant menus through Swiggy MCP.
- Explore menu categories and dishes.
- Browse menu items with pricing and availability information.
- Load additional menu categories.

### 🥗 Smart Food Discovery
- Vegetarian-only filtering.
- Search for specific dishes.
- View dish descriptions, prices and ratings.
- Identify bestselling and customizable menu items where available.

### 🛒 Live Swiggy Cart Integration
- Add menu items to the cart.
- Increase or decrease item quantities.
- Synchronize cart updates with Swiggy through MCP.
- View cart item counts and update status.

### 👥 Group Ordering Experience
- Campus-focused group ordering interface.
- Create and join group ordering experiences.
- Coordinate food choices with friends.

*Note: Group-order interactions in the current prototype use local frontend state and are not yet a production-grade shared multi-user cart.*

### 🔐 Authentication and Address Integration
- Swiggy OAuth 2.1 authentication flow.
- PKCE-based authorization.
- Retrieve saved Swiggy delivery addresses.
- Use the selected address for restaurant and menu discovery.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Integration | Swiggy MCP |
| Authentication | OAuth 2.1, PKCE |
| API Communication | REST APIs, MCP |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
                 STUDENT
                    |
                    v
          +---------------------+
          |   CampusPulse UI    |
          | Next.js + TypeScript|
          +---------------------+
                    |
                    | REST API
                    v
          +---------------------+
          |    FastAPI Backend  |
          | Authentication     |
          | API Routing         |
          | MCP Client          |
          +---------------------+
                    |
                    | OAuth 2.1
                    | Bearer Token
                    v
          +---------------------+
          |     Swiggy MCP      |
          +---------------------+
                    |
          +---------+----------+
          |         |          |
          v         v          v
      Addresses Restaurants  Menus
          |         |          |
          +---------+----------+
                    |
                    v
             Live Cart Updates
                    |
                    v
             CampusPulse UI
```

---

## 🚀 Live Deployment

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://campus-pulse-q04a1ho6i-subhrank-priyas-projects.vercel.app/ |
| Backend | Render | https://campuspulse-api-m9rj.onrender.com/ |
| API Documentation | FastAPI Swagger | https://campuspulse-api-m9rj.onrender.com/docs |

---

## 💻 Local Installation

### Prerequisites

Make sure you have:

- Node.js and npm
- Python 3.11+
- Git
- Swiggy MCP access and the required OAuth configuration

### 1. Clone the Repository

```bash
git clone https://github.com/subhrank09/Campus_Pulse.git
cd Campus_Pulse
```

### 2. Configure the Backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**

```powershell
venv\Scripts\activate
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create the environment file:

```bash
copy .env.example .env
```

On macOS / Linux:

```bash
cp .env.example .env
```

Configure the required Swiggy MCP and OAuth credentials in `backend/.env` according to the backend configuration.

Start the backend:

```bash
uvicorn main:app --reload --port 8000
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Configure the Frontend

Open a separate terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
copy .env.example .env.local
```

On macOS / Linux:

```bash
cp .env.example .env.local
```

Configure:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔑 Environment Variables

### Backend — `backend/.env`

Configure the following according to the actual backend OAuth implementation:

```env
SWIGGY_MCP_URL=https://mcp.swiggy.com/food
SWIGGY_ACCESS_TOKEN=
FRONTEND_ORIGIN=http://localhost:3000
```

Additional OAuth configuration may be required depending on the implementation in `config.py` and `oauth.py`.

### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

For production, configure the frontend variable with the deployed backend URL.

**Security:** Never commit `.env`, `.env.local`, OAuth secrets, access tokens or other credentials to GitHub. Use `.env.example` files for configuration templates.

---

## 📡 Backend API Overview

The FastAPI backend exposes endpoints for interacting with Swiggy MCP.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/swiggy/status` | GET | Check Swiggy connection status |
| `/api/swiggy/tools` | GET | Discover available MCP tools |
| `/api/swiggy/addresses` | GET | Retrieve saved addresses |
| `/api/swiggy/restaurants` | GET | Search restaurants |
| `/api/swiggy/restaurants/{restaurant_id}/menu` | GET | Retrieve restaurant menu |
| `/api/swiggy/menu/search` | GET | Search menu items |
| `/api/swiggy/cart` | GET | Retrieve cart |
| `/api/swiggy/cart` | POST | Update cart |

For request parameters and response formats, refer to the live Swagger documentation.

---

## 📁 Project Structure

```text
Campus_Pulse/
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── oauth.py
│   ├── mcp_client.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── .gitignore
│   └── routers/
│       └── swiggy.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   ├── assistant/
│   │   │   ├── discover/
│   │   │   ├── group-order/
│   │   │   ├── rewards/
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   ├── layouts/
│   │   │   └── ui/
│   │   │
│   │   └── lib/
│   │       └── swiggy.ts
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## 📈 Business Value

CampusPulse aims to create value across the student food ecosystem.

**For Students**
- Easier restaurant and food discovery.
- More convenient menu exploration.
- Better vegetarian food discovery.
- Simplified cart updates and group food experiences.

**For Swiggy**
- Potential to increase student engagement.
- Opportunities to encourage group ordering and repeat transactions.
- Improved discovery of restaurants among campus communities.
- Potential to strengthen student loyalty and retention.

**For Restaurant Partners**
- Greater visibility among campus audiences.
- Potential for increased group-order demand.
- Opportunities to attract repeat student customers.

These are intended business outcomes and opportunities, not measured production results.

---

## 🔮 Future Scope

- Real-time collaborative group carts.
- Split payments and individual contribution tracking.
- Campus-specific offers and student rewards.
- AI-powered food recommendations.
- Personalized budget-based meal discovery.
- Campus food trend analytics.
- Multi-campus expansion.

---

## 🎯 Competition

Built for **Swiggy Food for Thought Challenge 2.0**.

The project explores how Swiggy's existing food ecosystem and MCP capabilities can be used to improve food discovery and ordering experiences for college students.

**Crack the case. Shape the taste.**

---

## 👨‍💻 Author

**Subhrank Priya**

- GitHub: https://github.com/subhrank09
- LinkedIn: https://www.linkedin.com/in/subhrank-priya/
- Portfolio: https://subhrank-priya.vercel.app/

---

## 📄 License

This project was developed as a prototype for the Swiggy Food for Thought Challenge 2.0. All third-party names, services and trademarks belong to their respective owners.

