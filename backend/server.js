const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql2");
const path = require("path");
const session = require("express-session");
const PORT = 3000;

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(
  session({
    secret: "mysecret",
    resave: false,
    saveUninitialized: true,
  })
);

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "123456",
  database: "votedb",
});

db.connect((err) => {
  if (err) throw err;
  console.log("MySql Connected");
});

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/index.html"));
});

app.get("/main", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/MainPage.html"));
});

//route login

app.post("/login", (req, res) => {
  const { userID, userPass } = req.body;

  db.query(
    "SELECT * FROM user WHERE userId = ? AND userPass = ?",
    [userID, userPass],
    (err, results) => {
      if (err) {
        console.log(err);
        return res.send("Error Login.");
      }

      if (results.length > 0) {
        //login berhasil
        req.session.isLoggedIn = true;
        req.session.userId = userID;
        res.redirect("/main");
      } else {
        res.send("Id atau Password Salah");
      }
    }
  );
});

app.post("/vote", (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.json({ success: false, message: "Harus login dulu" });
  }

  const userId = req.session.userId;
  const candidate = req.body.candidate;

  db.query("SELECT * FROM vote WHERE userId = ?", [userId], (err, results) => {
    if (err) return res.json({ success: false, message: "DB error" });

    if (results.length > 0) {
      return res.json({ success: false, message: "Kamu sudah vote!" });
    }

    db.query(
      "INSERT INTO vote (userId, candidate) VALUES (?,?)",
      [userId, candidate],
      (err2) => {
        if (err2) {
          console.error("Vote insert error: ", err2);
          return res.json({ success: false, message: "Vote gagal" });
        }
        return res.json({ success: true, redirect: "/thankyou" });
      }
    );
  });
});

app.get("/thankyou", (req, res) => {
  if (!req.session.isLoggedIn) return res.redirect("/");
  res.sendFile(path.join(__dirname, "../frontend/pages/EndPage.html"));
});

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.listen(PORT, () => {
  console.log(`Server is running in PORT ${PORT}`);
});
