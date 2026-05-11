# StockFLOW 🚀
### *Enterprise Inventory & Supply Chain Management System*

StockFLOW is a powerful MERN stack application built to provide businesses with real-time control over their inventory. It streamlines the connection between suppliers, stock levels, and sales transactions through a secure, role-based interface.

![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)

---

## 📖 Table of Contents
- [Key Features](#-key-features)
- [User Roles](#-user-roles)
- [Tech Stack](#-tech-stack)
---

## ✨ Key Features
- **Real-Time Inventory**: Automated stock updates whenever a sale or purchase is recorded.
- **Supplier Management**: Maintain a database of suppliers and track procurement history.
- **Financial Tracking**: Monitor revenue from sales and expenditures from stock purchases.
- **Advanced Security**: JWT-based authentication and Bcrypt password hashing.
- **Responsive Dashboard**: Fully functional on desktop and mobile browsers.

## 👥 User Roles
The system utilizes **Role-Based Access Control (RBAC)** to ensure data security:
* **Admin**: Full access to User Management, Inventory, and Financial Reports.
* **Manager**: Can manage products and suppliers, and view inventory analytics.
* **Staff**: Focused on recording sales and updating daily stock counts.

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS, Axios.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM).
- **Auth**: JSON Web Tokens (JWT).

---

## 🏗️ Project Architecture
The project follows a **Modular Monolith** structure for the backend and a **Component-Based** architecture for the frontend.
