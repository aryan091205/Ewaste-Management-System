# E-Waste-X — E-Waste Pickup Request Portal

A web platform that lets users request doorstep pickup of their e-waste
(old electronics, batteries, appliances, etc.), track the request's status
through collection, and see the community's overall environmental impact.

Built as a social internship project, adapted from an open-source MERN
hackathon starter, and reworked into a focused pickup-request-and-tracking system.

## 🚀 Live Demo
- Frontend: https://ewastemanagement44.netlify.app
- Backend API: https://ewaste-backend-yyxc.onrender.com

## Features
- User registration/login (email + password)
- Submit an e-waste pickup request with item details, address, and an optional photo
- Track request status: Pending → Scheduled → Collected
- Community impact dashboard (total e-waste reported, CO₂ saved)
- Leaderboard of top contributors

## Tech stack
- **Frontend:** React (Vite), Tailwind CSS
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT with bcrypt password hashing
- **Image storage:** Cloudinary

See `SETUP.md` for local setup instructions.

## Author
**Jaideep Yadav**
GitHub: [@jaideep-exe](https://github.com/jaideep-exe)