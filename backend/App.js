const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

//Getting route configs
const userRoute = require('./routes/userRoutes')
const trackRoute = require('./routes/trackRoutes')
const foodRoute = require('./routes/foodRoutes')

//Creating server
const app = express();

//Applying middleware and security to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//Routes
app.use("/api/users",userRoute)
app.use("/api/tracks",trackRoute)
app.use("/api/foods",foodRoute)

module.exports = app;