const express = require('express');
const router = express.Router();

const {Login,Register,getProfile,updateCalorieGoal} = require('../controllers/userControllers');
const { rateLimit } = require('../middleware/rateLimitters')
const { middleWare } = require('../middleware/authMiddleware')

router.post("/login",rateLimit,Login)
router.post("/register",rateLimit,Register)
router.get("/me",middleWare,getProfile)
router.patch("/calorie-goal",middleWare,updateCalorieGoal)

module.exports = router;