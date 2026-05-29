const express = require("express");
const cors    = require("cors");
const morgan  = require("morgan");
const path    = require("path");
const connectDB = require("./config/db");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));
connectDB();

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth",         require("./routes/authRoutes"));
app.use("/api/jobs",         require("./routes/jobRoutes"));
app.use("/api/cv",           require("./routes/cvRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/admin",        require("./routes/adminRoutes"));
app.use("/api/saved-jobs",   require("./routes/savedJobRoutes"));
app.use("/api/ai",           require("./routes/aiRoutes"));

app.get("/", (req, res) => res.send("TalentAI Backend running..."));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
