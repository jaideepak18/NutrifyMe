const express = require('express');
const router = express.Router();

const {foods,search,AddNewFood} = require('../controllers/foodController')

const {adminMiddleware,middleWare} = require('../middleware/authMiddleware')

router.get("/foods",foods)
router.get("/foods/:name",search)
router.post("/Addnewfood",middleWare,adminMiddleware,AddNewFood)
module.exports = router;
