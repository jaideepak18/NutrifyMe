const foodModel = require('../models/foodSchema')

const foods = async (req, res) => {
    try {
        const filter = {};
        if (req.query.category && req.query.category !== "All") {
            filter.category = req.query.category;
        }
        let found = await foodModel.find(filter).sort({ category: 1, name: 1 });
        return res.status(200).json(found);
    }
    catch(err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to load foods" });
    }
}

const search = async(req,res)=>{
    let userName= (req.params.name || "").trim();
    try{
        const escaped = userName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        let datas= await foodModel.find({name:{
            $regex:escaped,$options:'i'
        }}).sort({ name: 1 });
        return res.status(200).json(datas);
    }
    catch(err){
        console.log(err);
        return res.status(500).json({ message: "Server Failed" });
    }
}


let AddNewFood = async(req,res)=>{
    let userData=req.body
    try{
        let data=await foodModel.create(userData)
        if(data){
            res.status(201).send({message:"food created",data:data})
        }
        
    }
    catch(err){
        console.log(err)
        res.status(500).send({message:err.message})
    }
}

module.exports = {foods,search,AddNewFood}