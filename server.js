require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (_req, res) => res.json({ message: "Peer Tutor API is running." }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/tutors", require("./routes/tutors"));
app.use("/api/sessions", require("./routes/sessions"));
app.use("/api/feedback", require("./routes/feedback"));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Peer Tutor API listening on http://localhost:${port}`));
