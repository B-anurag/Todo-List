const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name:String,
    email:{
        type:String,
         unique:[true, 'Email already exists']
        },
        Password:String
},{
    timestamps:true
})

const userModel = mongoose.model('User',userSchema);

module.exports = userModel;