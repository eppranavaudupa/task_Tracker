require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const usersRouter = require('./routes/users')
const tasksRouter = require('./routes/tasks')

const app = express()
app.use(express.json())


app.use('/api/users', usersRouter)
app.use('/api/tasks', tasksRouter)

const clientPath = path.join(__dirname, '..', 'client') // adjust if your client folder is elsewhere
app.use(express.static(clientPath))

app.get('*', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'))
})

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/task-tracker'
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error', err))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
