const express = require('express');
const router = express.Router();

const {AddFoodTrack,myTrack,myTrackDate,deleteFoodTrack} = require('../controllers/trackController')
const {adminMiddleware,middleWare} = require('../middleware/authMiddleware')

router.post("/addfoodtrack",middleWare,AddFoodTrack)
router.get("/myTrack/:id",middleWare,myTrack)
router.get("/myTrack/:date/:userId",middleWare,myTrackDate)
router.delete("/:id",middleWare,deleteFoodTrack)

module.exports = router;