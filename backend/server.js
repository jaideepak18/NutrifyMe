require('dotenv').config();
const app = require('./App');
const connectDB = require('./config/db')

const startServer = ()=>{
    connectDB();
    app.listen(process.env.PORT,()=>{
        console.log(`Server is running on port ${process.env.PORT}`)
    })
}

startServer()