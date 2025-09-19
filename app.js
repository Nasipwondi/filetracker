app.get("/files", checkNotAuthenticated, (req, res) => {
  pool.query("SELECT * FROM files", (err, results) => {
    if (err) {
      console.log(err);
      res.status(500).send("Server Error");
    } else {
      res.render("files/index", { files: results.rows });
    }
  });
});

// Create file
app.get("/files/create", checkNotAuthenticated, (req, res) => {
  res.render("files/create");
});

app.post("/files/create", checkNotAuthenticated, (req, res) => {
  const { name, departments_id, directorates_id, fileno, created_at } = req.body;

  pool.query(
    "INSERT INTO files (name, departments_id, directorates_id, created_at) VALUES ($1, $2, $3, $4, $5)",
    [name, departments_id, directorates_id, fileno, created_at],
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
app.get("/departments/create", checkNotAuthenticated, (req, res) => {
  res.render("departments/create");
});

app.post("/departments/create", checkNotAuthenticated, (req, res) => {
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
app.get("/directorates/create", checkNotAuthenticated, (req, res) => {
  res.render("directorates/create");
});

app.post("/directorates/create", checkNotAuthenticated, (req, res) => {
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
app.get("/staff/create", checkNotAuthenticated, (req, res) => {
  res.render("staff/create");
});

app.post("/staff/create", checkNotAuthenticated, (req, res) => {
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