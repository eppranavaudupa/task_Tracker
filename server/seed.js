require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./models/User')
const Task = require('./models/Task')

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/task-tracker'

async function seed() {
  await mongoose.connect(MONGO_URI)
  console.log('Connected to', MONGO_URI)

  await User.deleteMany({})
  await Task.deleteMany({})

  const alice = new User({ name: 'Alice', email: 'alice@gmail.com' })
  const bob = new User({ name: 'Bob', email: 'bob@gmail.com' })
  const charlie = new User({ name: 'Charlie', email: 'charlie@gmail.com' })

  await alice.save()
  await bob.save()
  await charlie.save()

  const t1 = new Task({ title: 'Setup DB schema', description: 'Create MongoDB collections', assigneeId: bob._id, status: 'todo', dueDate: new Date(Date.now()+7*24*3600*1000) })
  const t2 = new Task({ title: 'Implement auth', description: 'JWT login and register', assigneeId: alice._id, status: 'in-progress', dueDate: new Date(Date.now()+3*24*3600*1000) })
  const t3 = new Task({ title: 'Design frontend', description: 'HTML/CSS layout', assigneeId: null, status: 'todo' })
  const t4 = new Task({ title: 'Write README', description: 'Project documentation and deployment steps', assigneeId: charlie._id, status: 'done' })

  await t1.save(); await t2.save(); await t3.save(); await t4.save()

  console.log('Seeded users and tasks')
  mongoose.disconnect()
}

seed().catch(err => { console.error(err); process.exit(1) })
