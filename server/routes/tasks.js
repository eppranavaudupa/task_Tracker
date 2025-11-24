const express = require('express')
const router = express.Router()
const Task = require('../models/Task')
const User = require('../models/User')
const mongoose = require('mongoose')

// GET /api/tasks
router.get('/', async (req,res) => {
  try {
    // optionally support ?status=done etc
    const filter = {}
    if (req.query.status) filter.status = req.query.status
    const tasks = await Task.find(filter).populate('assigneeId', 'name email').lean()
    // normalize returned fields to include assignee and assigneeId
    const out = tasks.map(t => ({
      ...t,
      _id: t._id.toString(),
      assigneeId: t.assigneeId ? t.assigneeId._id.toString() : null,
      assignee: t.assigneeId ? { _id: t.assigneeId._id.toString(), name: t.assigneeId.name, email: t.assigneeId.email } : null
    }))
    res.json(out)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/tasks
router.post('/', async (req,res) => {
  try {
    const { title, description, assigneeId, status, dueDate } = req.body
    const t = new Task({
      title, description,
      assigneeId: assigneeId || null,
      status: status || 'todo',
      dueDate: dueDate ? new Date(dueDate) : null
    })
    await t.save()
    const populated = await Task.findById(t._id).populate('assigneeId', 'name email').lean()
    res.status(201).json({
      ...populated,
      _id: populated._id.toString(),
      assigneeId: populated.assigneeId ? populated.assigneeId._id.toString() : null,
      assignee: populated.assigneeId ? { _id: populated.assigneeId._id.toString(), name: populated.assigneeId.name, email: populated.assigneeId.email } : null
    })
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: 'Bad request' })
  }
})

// GET /api/tasks/:id
router.get('/:id', async (req,res) => {
  try {
    const id = req.params.id
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const t = await Task.findById(id).populate('assigneeId','name email').lean()
    if (!t) return res.status(404).json({ error: 'Not found' })
    res.json({
      ...t,
      _id: t._id.toString(),
      assigneeId: t.assigneeId ? t.assigneeId._id.toString() : null,
      assignee: t.assigneeId ? { _id: t.assigneeId._id.toString(), name: t.assigneeId.name, email: t.assigneeId.email } : null
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// PATCH /api/tasks/:id
router.patch('/:id', async (req,res) => {
  try {
    const id = req.params.id
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const patch = {}
    const allowed = ['title','description','assigneeId','status','dueDate']
    allowed.forEach(k => { if (req.body[k] !== undefined) patch[k] = req.body[k] })
    if (patch.dueDate) patch.dueDate = new Date(patch.dueDate)
    const updated = await Task.findByIdAndUpdate(id, patch, { new: true }).populate('assigneeId','name email').lean()
    if (!updated) return res.status(404).json({ error: 'Not found' })
    res.json({
      ...updated,
      _id: updated._id.toString(),
      assigneeId: updated.assigneeId ? updated.assigneeId._id.toString() : null,
      assignee: updated.assigneeId ? { _id: updated.assigneeId._id.toString(), name: updated.assigneeId.name, email: updated.assigneeId.email } : null
    })
  } catch (err) {
    console.error(err)
    res.status(400).json({ error: 'Bad request' })
  }
})

// DELETE /api/tasks/:id
router.delete('/:id', async (req,res) => {
  try {
    const id = req.params.id
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const removed = await Task.findByIdAndDelete(id)
    if (!removed) return res.status(404).json({ error: 'Not found' })
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})


module.exports = router
