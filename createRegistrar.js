const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const User = require("./models/User");

const MONGO_URI = "mongodb://127.0.0.1:27017/rdcollege_erp?replicaSet=rs0";

const registrarData = {
  firstName: "registrar",
  lastName: "",
  email: "registrar@rdmail.com",
  password: "123456",
  mobNo: "",
};

async function createRegistrar() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    // Check existing email
    const existingUser = await User.findOne({
      email: registrarData.email,
    });

    if (existingUser) {
      console.log("User already exists with this email.");
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registrarData.password, 10);

    // Create registrar account
    const registrar = await User.create({
      firstName: registrarData.firstName,
      lastName: registrarData.lastName,
      email: registrarData.email,
      password: hashedPassword,
      mobNo: registrarData.mobNo,
      userRole: "registrar",
      status: "Active",
    });

    console.log("Registrar created successfully!");

    console.log({
      id: registrar._id,
      name: `${registrar.firstName} ${registrar.lastName}`,
      email: registrar.email,
      role: registrar.userRole,
      status: registrar.status,
    });
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createRegistrar();
