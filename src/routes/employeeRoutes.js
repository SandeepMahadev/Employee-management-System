const express = require("express");
const Employee = require("../models/Employee");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { search = "", status } = req.query;
    const query = {};

    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [
        { name: regex },
        { department: regex },
        { designation: regex },
        { email: regex },
      ];
    }

    if (status && status !== "All") {
      query.status = status;
    }

    const employees = await Employee.find(query).sort({ name: 1 });
    res.json(employees);
  } catch (error) {
    console.error("Failed to fetch employees:", error);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
});

router.post("/", async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    console.error("Failed to create employee:", error);
    if (error.code === 11000) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }
    res.status(400).json({ message: "Failed to create employee" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.json(employee);
  } catch (error) {
    console.error("Failed to update employee:", error);
    res.status(400).json({ message: "Failed to update employee" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByIdAndDelete(id);

    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.json({ message: "Employee deleted" });
  } catch (error) {
    console.error("Failed to delete employee:", error);
    res.status(400).json({ message: "Failed to delete employee" });
  }
});

module.exports = router;

