# 🎬 Nixflix

This project is a full-stack Netflix-style application that allows users to:
- 🔍 Browse and select movies
- ▶️ Watch YouTube trailers 
- 🎥 Stream full movies from torrent sources

## 🧩 Features

- User authentication and protected routes
- Frontend built with **React**
- Backend using **Node.js + Express**
-  User management
- Video streaming via torrents
- Trailer via YouTube

## 📁 Project Structure

/backend
├── controllers/
├── models/
├── public/
├── routes/
├── services/
├── app.js
└── .env

/frontend
├── public/
├── src/
│ ├── assets/
│ ├── components/
│ ├── services/
│ └── styles/
└── App.jsx

shell
Copy
Edit

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Phpmyadmin (or your preferred database)

### Installation

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install

# Start backend
cd backend
node app.js

# Start frontend
cd frontend
npm run dev

⚙️ Environment Variables
Create a .env file in the /backend directory and add your secrets (DB URI, JWT secret, etc.)

📌 Notes
This project is for educational and demonstration purposes.

Ensure legal compliance when working with torrents.