const mongoose = require('mongoose');

const connectDB = async()=>{
    try{
        let data = await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected successfully")
    }
    catch(err){
        console.log(err,"Failed to connect to MongoDB")
    }
}

module.exports = connectDB;