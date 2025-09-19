const express = require("express");
const { pool } = require("./dbConfig");
const bcrypt = require("bcrypt");
const passport = require("passport");
const flash = require("express-flash");
const session = require("express-session");
require("dotenv").config();
const app = express();

const PORT = process.env.PORT || 3000;

const initializePassport = require("./passportConfig");

initializePassport(passport);

// Middleware

// Parses details from a form
app.use(express.urlencoded({ extended: false }));
app.set("view engine", "ejs");

app.use(
  session({
    // Key we want to keep secret which will encrypt all of our information
    secret: process.env.SESSION_SECRET,
    // Should we resave our session variables if nothing has changes which we dont
    resave: false,
    // Save empty value if there is no vaue which we do not want to do
    saveUninitialized: false
  })
);
// Funtion inside passport which initializes passport
app.use(passport.initialize());
// Store our variables to be persisted across the whole session. Works with app.use(Session) above
app.use(passport.session());
app.use(flash());

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/users/register", checkAuthenticated, (req, res) => {
  res.render("register");
});

app.get("/users/login", checkAuthenticated, (req, res) => {
  // flash sets a messages variable. passport sets the error message
  console.log(req.session.flash.error);
  res.render("login");
});

app.get("/users/dashboard", checkNotAuthenticated, (req, res) => {
  console.log(req.isAuthenticated());
  res.render("dashboard", { user: req.user.name });
});

app.get("/users/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err); // Handle any errors that might occur during logout
    }
    res.render("index", { message: "You have logged out successfully" });
  });
});

app.post("/users/register", async (req, res) => {
  let { name, email, password, password2 } = req.body;

  let errors = [];

  console.log({
    name,
    email,
    password,
    password2
  });

  if (!name || !email || !password || !password2) {
    errors.push({ message: "Please enter all fields" });
  }

  if (password.length < 6) {
    errors.push({ message: "Password must be a least 6 characters long" });
  }

  if (password !== password2) {
    errors.push({ message: "Passwords do not match" });
  }

  if (errors.length > 0) {
    res.render("register", { errors, name, email, password, password2 });
  } else {
    hashedPassword = await bcrypt.hash(password, 10);
    console.log(hashedPassword);
    // Validation passed
    pool.query(
      `SELECT * FROM users
        WHERE email = $1`,
      [email],
      (err, results) => {
        if (err) {
          console.log(err);
        }
        console.log(results.rows);

        if (results.rows.length > 0) {
          return res.render("register", {
            message: "Email already registered"
          });
        } else {
          pool.query(
            `INSERT INTO users (name, email, password)
                VALUES ($1, $2, $3)
                RETURNING id, password`,
            [name, email, hashedPassword],
            (err, results) => {
              if (err) {
                throw err;
              }
              console.log(results.rows);
              req.flash("success_msg", "You are now registered. Please log in");
              res.redirect("/users/login");
            }
          );
        }
      }
    );
  }
});

app.post(
  "/users/login",
  passport.authenticate("local", {
    successRedirect: "/users/dashboard",
    failureRedirect: "/users/login",
    failureFlash: true
  })
);

function checkAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return res.redirect("/users/dashboard");
  }
  next();
}

function checkNotAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/users/login");
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


app.get("/files", checkNotAuthenticated, (req, res) => {
  pool.query("SELECT * FROM files", (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("files/new", { files: results.rows });
    }
  });
});

// Create file
app.get("/files/new", checkNotAuthenticated, (req, res) => {
  res.render("files/new");
});

app.post("/files/new", checkNotAuthenticated, (req, res) => {
  const { name, departments_id, directorates_id, fileno, created_at } = req.body;

  pool.query(
    "INSERT INTO files (name, departments_id, directorates_id, fileno, created_at) VALUES ($1, $2, $3, $4, $5)",
    [name, departments_id, directorates_id, fileno, created_at],
    (err, results) => {
      if (err) {
        throw err;
      }
        console.log(results.rows);
        req.flash("success_msg", "You have created a new file");

        res.redirect("/files/new");
      }
    
  );
});


// Edit file
app.get("/files/edit/:id", checkNotAuthenticated, (req, res) => {
  const fileId = req.params.id;
  pool.query("SELECT * FROM files WHERE id = $1", [fileId], (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("files/edit", { file: results.rows[0] });
    }
  });
});

app.post("/files/edit/:id", checkNotAuthenticated, (req, res) => {
  const { name, departments_id, directorates_id, fileno, created_at } = req.body;
  const fileId = req.params.id;

  pool.query(
    "UPDATE files SET name = $1, department_id = $2, directorates_id = $3, fileno = $4, created_at = $5 WHERE id = $6",
    [name, departments_id, directorates_id, fileno, created_at, fileId],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/files");
      }
    }
  );
});

// Delete file
app.get("/files/delete/:id", checkNotAuthenticated, (req, res) => {
  const fileId = req.params.id;
  pool.query("DELETE FROM files WHERE id = $1", [fileId], (err) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.redirect("/files");
    }
  });
});


app.get("/departments", checkNotAuthenticated, (req, res) => {
  pool.query("SELECT * FROM departments", (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("departments/index", { department: results.rows });
    }
  });
});

// Create file
app.get("/departments/new", checkNotAuthenticated, (req, res) => {
  res.render("departments/new");
});

app.post("/departments/new", checkNotAuthenticated, (req, res) => {
  const { name, directorates_id } = req.body;

  pool.query(
    "INSERT INTO departments (name, directorates_id) VALUES ($1, $2)",
    [name, directorates_id],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/departments");
      }
    }
  );
});

// Edit file
app.get("/departments/edit/:id", checkNotAuthenticated, (req, res) => {
  const departmentId = req.params.id;
  pool.query("SELECT * FROM departments WHERE id = $1", [departmentId], (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("departments/edit", { department: results.rows[0] });
    }
  });
});

app.post("/departments/edit/:id", checkNotAuthenticated, (req, res) => {
  const { name, directorates_id } = req.body;
  const departmentId = req.params.id;

  pool.query(
    "UPDATE departments SET name = $1, directorates_id = $2  =  WHERE id = $3",
    [name, directorates_id, departmentId],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/departments");
      }
    }
  );
});

// Delete file
app.get("/departments/delete/:id", checkNotAuthenticated, (req, res) => {
  const departmentId = req.params.id;
  pool.query("DELETE FROM departments WHERE id = $1", [departmentId], (err) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.redirect("/departments");
    }
  });
});

app.get("/directorates", checkNotAuthenticated, (req, res) => {
  pool.query("SELECT * FROM directorates", (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("directorates/index", { directorate: results.rows });
    }
  });
});

// Create file
app.get("/directorates/new", checkNotAuthenticated, (req, res) => {
  res.render("directorates/new");
});

app.post("/directorates/new", checkNotAuthenticated, (req, res) => {
  const { name } = req.body;

  pool.query(
    "INSERT INTO files (name) VALUES ($1 )",
    [name ],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/directorates");
      }
    }
  );
});

// Edit file
app.get("/directorates/edit/:id", checkNotAuthenticated, (req, res) => {
  const directorateId = req.params.id;
  pool.query("SELECT * FROM directorates WHERE id = $1", [directorateId], (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("directorates/edit", { directorate: results.rows[0] });
    }
  });
});

app.post("/directorates/edit/:id", checkNotAuthenticated, (req, res) => {
  const { name } = req.body;
  const directorateId = req.params.id;

  pool.query(
    "UPDATE directorates SET name = $1,   WHERE id = $2",
    [name, directorateId],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/directorates");
      }
    }
  );
});

// Delete file
app.get("/directorates/delete/:id", checkNotAuthenticated, (req, res) => {
  const directorateId = req.params.id;
  pool.query("DELETE FROM directorates WHERE id = $1", [directorateId], (err) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.redirect("/directorates");
    }
  });
});


app.get("/staff", checkNotAuthenticated, (req, res) => {
  pool.query("SELECT * FROM staff", (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("staff/index", { staff: results.rows });
    }
  });
});

// Create file
app.get("/staff/new", checkNotAuthenticated, (req, res) => {
  res.render("staff/create");
});

app.post("/staff/new", checkNotAuthenticated, (req, res) => {
  const { name, departments_id, directorates_id } = req.body;

  pool.query(
    "INSERT INTO staff (name, departments_id, directorates_id) VALUES ($1, $2, &3)",
    [name, departments_id, directorates_id],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/staff");
      }
    }
  );
});

// Edit file
app.get("/staff/edit/:id", checkNotAuthenticated, (req, res) => {
  const staffId = req.params.id;
  pool.query("SELECT * FROM staff WHERE id = $1", [staffId], (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("staff/edit", { staff: results.rows[0] });
    }
  });
});

app.post("/staff/edit/:id", checkNotAuthenticated, (req, res) => {
  const { name, departments_id, directorates_id } = req.body;
  const staffId = req.params.id;

  pool.query(
    "UPDATE staff SET name = $1, departments_id = $2, directorates_id = $3  =  WHERE id = $4",
    [name, directorates_id, departments_id, staffId],
    (err) => {
      if (err) {
        console.log(err);
        res.status(500).send("Server Error");
      } else {
        res.redirect("/staff");
      }
    }
  );
});

// Delete file
app.get("/staff/delete/:id", checkNotAuthenticated, (req, res) => {
  const staffId = req.params.id;
  pool.query("DELETE FROM staff WHERE id = $1", [staffId], (err) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.redirect("/staff");
    }
  });
});
