const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
const bcrypt=require("bcrypt");

const app=express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/mydb");

const User=mongoose.model("User",{
  username:String,
  password:String,
  paid:{type:Boolean,default:false}
});

app.post("/register", async(req,res)=>{
  const {username,password}=req.body;

  const existing=await User.findOne({username});
  if(existing) return res.send("User exists");

  const hash=await bcrypt.hash(password,10);

  await new User({username,password:hash}).save();

  res.send("Registered successfully");
});

app.post("/login", async(req,res)=>{
  const {username,password}=req.body;

  const user=await User.findOne({username});
  if(!user) return res.send("Invalid");

  const match=await bcrypt.compare(password,user.password);

  if(match) res.send("Login successful");
  else res.send("Invalid");
});

app.post("/pay", async(req,res)=>{
  await User.updateOne(
    {username:req.body.username},
    {paid:true}
  );
  res.send("Payment done");
});

app.get("/users", async(req,res)=>{
  const users=await User.find();
  res.json(users);
});

app.listen(5000,()=>console.log("Server running"));