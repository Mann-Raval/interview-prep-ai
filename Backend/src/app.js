const express = require('express');
const cookieParser = require('cookie-parser');
const authRouter = require("../src/routes/auth.route")
const interviewRouter = require("./routes/interview.routes")

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth",authRouter)
app.use("/api/interview", interviewRouter)

module.exports = app;