const trackModel = require('../models/trackSchema');
const foodModel = require('../models/foodSchema');

const ALLOWED_MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snacks"];

const formatDateDmy = (input) => {
    if (!input) {
        const now = new Date();
        return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
    }
    const str = String(input).trim();
    const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
        return `${Number(isoMatch[3])}/${Number(isoMatch[2])}/${Number(isoMatch[1])}`;
    }
    const dmyMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmyMatch) {
        return `${Number(dmyMatch[1])}/${Number(dmyMatch[2])}/${Number(dmyMatch[3])}`;
    }
    const parsed = new Date(str);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`;
};

let AddFoodTrack = async(req,res)=>{
    try{
        const { userId, foodId, quantity, mealType, date } = req.body;

        if (userId && String(userId) !== String(req.user.id)) {
            return res.status(403).send({"message":"Forbidden: cannot add tracking entry for another user"});
        }

        if (!foodId) {
            return res.status(400).send({"message":"foodId is required"});
        }

        const numericQty = Number(quantity);
        if (!Number.isFinite(numericQty) || numericQty <= 0) {
            return res.status(400).send({"message":"Quantity must be a positive number"});
        }

        const resolvedMealType = mealType || "Snacks";
        if (!ALLOWED_MEAL_TYPES.includes(resolvedMealType)) {
            return res.status(400).send({"message":"Invalid mealType. Must be Breakfast, Lunch, Dinner, or Snacks"});
        }

        const foodExists = await foodModel.findById(foodId);
        if (!foodExists) {
            return res.status(404).send({"message":"Food item not found"});
        }

        const formattedDate = formatDateDmy(date);
        if (!formattedDate) {
            return res.status(400).send({"message":"Invalid date format"});
        }

        let created = await trackModel.create({
            userId: req.user.id,
            foodId,
            quantity: numericQty,
            mealType: resolvedMealType,
            date: formattedDate
        });

        const populated = await trackModel.findById(created._id).populate("foodId");

        return res.status(201).send({
            "message":"track added successfully",
            "track": populated
        });
    }
    catch(err){
        if (err.name === "CastError" || err.name === "ValidationError") {
            return res.status(400).send({"message": err.message});
        }
        console.log(err);
        return res.status(500).send({"message":"server failed to load"});
    }
}

const myTrack = async(req,res)=>{
    let id=req.params.id;
    if (String(id) !== String(req.user.id)) {
        return res.status(403).send({"message":"Forbidden: cannot access another user's tracking records"});
    }
    try{
        let data=await trackModel.find({userId: req.user.id}).populate("foodId").sort({createdAt: -1});
        return res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        return res.status(500).send({"message":"server failed to load"});
    }
}

const myTrackDate = async (req, res) => {
    let id = req.params.userId;
    if (String(id) !== String(req.user.id)) {
        return res.status(403).send({message: "Forbidden: cannot access another user's tracking records"});
    }
    let stringDate = formatDateDmy(req.params.date);
    if (!stringDate) {
        return res.status(400).send({message: "Invalid date parameter"});
    }
    try {
        let data = await trackModel.find({
            userId: req.user.id,
            date: stringDate
        }).populate("foodId").sort({createdAt: 1});

        return res.status(200).send(data);
    }
    catch (err) {
        console.log(err);
        return res.status(500).send({
            message: "Server failed to load"
        });
    }
}

const deleteFoodTrack = async (req, res) => {
    try {
        const track = await trackModel.findById(req.params.id);
        if (!track) {
            return res.status(404).send({ message: "Tracking record not found" });
        }
        if (String(track.userId) !== String(req.user.id)) {
            return res.status(403).send({ message: "Forbidden: cannot delete another user's tracking record" });
        }
        await track.deleteOne();
        return res.status(200).send({ message: "Tracking record removed" });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).send({ message: "Invalid tracking record ID" });
        }
        console.log(err);
        return res.status(500).send({ message: "Failed to remove tracking record" });
    }
};

module.exports = {AddFoodTrack,myTrack,myTrackDate,deleteFoodTrack}