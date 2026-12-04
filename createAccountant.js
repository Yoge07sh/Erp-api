const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

const MONGO_URI = "mongodb://127.0.0.1:27017/rdcollege_erp?replicaSet=rs0";

const createAccountant = async () => {
  try {
    await mongoose.connect(MONGO_URI);

    console.log("MongoDB connected");

    const email = "accountant@rdmail.com";

    // Check existing accountant
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Accountant already exists");

      // Fix role if it was previously missing
      existingUser.userRole = "accountant";
      await existingUser.save();

      console.log("Accountant role updated:", existingUser.userRole);
      return;
    }

    const hashedPassword = await bcrypt.hash("123456", 10);

    const accountant = await User.create({
      firstName: "Accountant",
      lastName: "ERP",
      email,
      password: hashedPassword,
      userRole: "accountant",
      status: "Active",
    });

    console.log("Accountant created successfully");
    console.log("Email:", accountant.email);
    console.log("Role:", accountant.userRole);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAccountant();
