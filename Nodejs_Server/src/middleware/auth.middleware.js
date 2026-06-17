const jwt = require('jsonwebtoken');

async function authUser(req, res, next) {
  const tokenFromCookie = req.cookies && req.cookies.token;
  const tokenFromHeader = req.headers && req.headers.authorization && req.headers.authorization.split(' ')[1];
  const token = tokenFromCookie || tokenFromHeader;

  if(!token){
    return res.status(401).json({message: "unauthorized"});
  }

  try {
    const decoded = await jwt.verify(token, process.env.jwt_SECRET);
    req.user = decoded;
    next();
  }
  catch(err){
    console.error(err);
    return res.status(500).json({message: "internal server error"});
  }
}

module.exports = authUser;