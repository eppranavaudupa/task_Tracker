const mongoose = require('mongoose')
const Schema = mongoose.Schema

const TaskSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  assigneeId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['todo','in-progress','done'], default: 'todo' },
  dueDate: { type: Date },
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Task', TaskSchema)
