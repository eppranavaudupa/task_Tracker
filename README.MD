#  Task Tracker Application  
A lightweight Task Management System built using Node.js, Express, MongoDB, and  Frontend(HTML + CSS + JS).  
This application allows users to create, assign, update, filter, and track tasks, demonstrating practical user–task relationships and derived state selectors.

## Core Functionalities
 Create new tasks with:
    - Title  
    - Description  
    - Assigned user  
    - Due date  
    - Update task status (Pending → Completed)
    - Filter tasks:
    - All tasks  
    - Assigned to me  
    - Completed tasks  
- Relationship demonstration:
  - User <--> Task linking  
- Derived state example:
  - “Tasks assigned to X user” selector  
- MongoDB Atlas integration for persistent storage  

---
#### Installation & Setup
1. Clone the repo
 git clone https://github.com/eppranavaudupa/task_Tracker
 cd  taskTracker

2.Install Backend Dependencies
    cd server
    npm install

3. Configure Environment Variables (.env)
    Create a server/.env file:
    PORT=5000
    MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/task-tracker

4. Start Backend Server
    npm run dev
    or
    node server.js

5. Run Frontend
    http://localhost:5000/
    




