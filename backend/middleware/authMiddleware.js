const jwt=require('jsonwebtoken');

const middleWare = (req,res,next)=>{
    let auth=req.headers.authorization
    if(!auth || !auth.startsWith('Bearer ')){
        return res.status(401).send({"message":"unauthorized user"})
    }
    let token=auth.split(' ')[1]
    if(!token){
        return res.status(401).send({"message":"unauthorized entry"})
    }
    jwt.verify(token,process.env.SECRET_KEY,(err,success)=>{
        if(success){
            req.user=success;
            next()
        }
        else{
            return res.status(401).send({"message":"unauthorized/token invalid"})
        }
    })
}

const adminMiddleware = (req,res,next)=>{
    if(req.user.role!="admin"){
        res.status(401).send("only admin is allowed")
    }
    else{
        next()
    }
}

module.exports = {adminMiddleware,middleWare} 