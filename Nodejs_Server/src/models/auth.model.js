const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },email:{
        type:String,
        required:true,
        unique:true,
    },Password:{
        type:String,
        required:true
    }
})

const userModel = mongoose.Model('user',UserSchema)

module.exports = userModel;