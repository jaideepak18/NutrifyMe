const limiter = require('express-rate-limit');

const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:20,
    skipSuccessfulRequests:true,
    message:{message:"Too many attempts, please try again after 5 mins"}
})

module.exports = { rateLimit};