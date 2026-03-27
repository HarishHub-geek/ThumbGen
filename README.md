# AI Thumbnail Generator (Fullstack)

An AI-powered thumbnail generator web application that allows users to generate professional YouTube thumbnails using AI. The application uses HF API for AI generation, Cloudinary for image storage, and MongoDB for data management.

---

## Features

- AI-powered thumbnail generation
- Multiple thumbnail styles and aspect ratios
- User authentication (Login / Register)
- Save and view generated thumbnails
- Cloud image storage using Cloudinary
- Responsive modern UI

---

## Tech Stack

Frontend:
- React.js
- Vite
- TypeScript
- Tailwind CSS

Backend:
- Node.js
- Express.js
- TypeScript

Database:
- MongoDB Atlas

Cloud Services:
- Cloudinary (Image Storage)
- Google Gemini API (AI Generation)

---

## Project Structure

thumblify_fullstack/
│
├── client/ # Frontend React application
├── server/ # Backend Node.js application
└── README.md


---

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/HarishHub-geek/ThumbGen.git
cd thumblify-fullstack
2. Setup Backend
Go to server folder:

cd server
npm install

Run server:

npm run server
Server runs on:

http://localhost:3000

3. Setup Frontend
Open new terminal:

cd client
npm install
npm run dev
Frontend runs on:

http://localhost:5173
Usage
Open the application in browser

Login or register

Enter thumbnail prompt

Select style and aspect ratio

Generate and download thumbnail

Environment Variables
Server .env file requires:

MONGODB_URI
SESSION_SECRET
GEMINI_API_KEY
CLOUDINARY_URL

Author : Harish Kumar
GitHub: https://github.com/HarishHub-geek/

License
This project is for educational purposes.


1. Go to your repo:
https://github.com/HarishHub-geek/ThumbGen


---
