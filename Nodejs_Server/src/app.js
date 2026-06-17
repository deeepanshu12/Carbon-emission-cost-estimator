const express = require('express')
const authroute = require('./routes/auth.routes')
const carbonroute = require('./routes/carbon.route')
const app = express();
app.use(express.json())
// app.use('/api/auth', authroute);
app.use('/api/carbon', carbonroute);
module.exports = app;