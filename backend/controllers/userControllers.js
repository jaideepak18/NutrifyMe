const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

const sanitizeUser = (user) => ({
    id: user._id,
    name: user.name,
    age: user.age,
    email: user.email,
    height: user.height,
    weight: user.weight,
    role: user.role,
    dailyCalorieGoal: user.dailyCalorieGoal ?? 2000
});

const Register = async (req,res)=>{
    try{
        const { name, age, email, password, height, weight } = req.body;

        if(!password || String(password).length < 8){
            return res.status(400).send({"message":"Password must be at least 8 characters long"});
        }

        const hashedPassword = await bcrypt.hash(String(password), 10);
        const data = await userModel.create({
            name: typeof name === 'string' ? name.trim() : name,
            age: Number(age),
            email: typeof email === 'string' ? email.trim().toLowerCase() : email,
            password: hashedPassword,
            height: Number(height),
            weight: Number(weight),
            role: "user"
        });

        return res.status(201).send({
            "message":"user created successfully",
            "user": sanitizeUser(data)
        });
    }
    catch(err){
        if(err.code === 11000){
            return res.status(409).send({"message":"An account with this email already exists"});
        }
        if(err.name === "ValidationError"){
            const firstMessage = Object.values(err.errors).map((e) => e.message)[0] || "Invalid registration details";
            return res.status(400).send({"message": firstMessage});
        }
        console.log(err);
        return res.status(500).send({"message":"Unable to create account"});
    }
}

const Login = async(req,res)=>{
    try{
        const { email, password } = req.body;
        if(!email || !password){
            return res.status(400).send({"message":"Email and password are required"});
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        let data = await userModel.findOne({email: normalizedEmail});
        if(!data){
            return res.status(401).send({"message":"Invalid email or password"});
        }

        const success = await bcrypt.compare(String(password), data.password);
        if(!success){
            return res.status(401).send({"message":"Invalid email or password"});
        }

        const token = jwt.sign(
            {id:data._id,role:data.role,email:data.email},
            process.env.SECRET_KEY,
            {expiresIn:"7d"}
        );

        return res.status(200).send({
            "message":"login successfull",
            "token":token,
            "user": sanitizeUser(data)
        });
    }
    catch(err){
        console.log(err);
        return res.status(500).send({"message":"Unable to sign in"});
    }
}

const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }
        return res.status(200).send({ user: sanitizeUser(user) });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Failed to load user profile" });
    }
};

const updateCalorieGoal = async (req, res) => {
    try {
        const goal = Number(req.body.dailyCalorieGoal);
        if (!Number.isFinite(goal) || goal < 500 || goal > 10000) {
            return res.status(400).send({
                message: "Daily calorie goal must be between 500 and 10000 kcal"
            });
        }

        const updated = await userModel.findByIdAndUpdate(
            req.user.id,
            { dailyCalorieGoal: Math.round(goal) },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updated) {
            return res.status(404).send({ message: "User not found" });
        }

        return res.status(200).send({
            message: "Daily calorie goal updated",
            dailyCalorieGoal: updated.dailyCalorieGoal,
            user: sanitizeUser(updated)
        });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Failed to update daily calorie goal" });
    }
};

module.exports = {Login , Register, getProfile, updateCalorieGoal}