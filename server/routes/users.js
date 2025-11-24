const express = require('express')
const router = express.Router()
const User = require('../models/User')

router.get('/', async (req,res) => {
  try {
    const users = await User.find().lean()
    res.json(users)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/', async (req,res) => {
  try {
    const u = new User(req.body)
    await u.save()
    res.status(201).json(u)
  } catch (err) {
    res.status(400).json({ error: 'Bad request' })
  }
})

module.exports = router
