
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const {
  registerSchema,
  loginSchema
} = require("../validators/authValidator");

const registerUser = async (req, res) => {
  try {
    // 1. Validate incoming request data
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    const { name, email, password } = validation.data;

    // 2. Check whether the email is already registered
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    // 3. Hash the password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create the user (public registration always creates developers)
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "developer"
    });

    // 5. Generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 6. Return token and safe user details
    return res.status(201).json({
      success: true,
      message: "Account registered successfully",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });

  } catch (error) {
  if (error.code === 11000) {
    console.error("Duplicate key error:", {
      keyPattern: error.keyPattern,
      keyValue: error.keyValue
    });

    return res.status(409).json({
      success: false,
      message: "An account with this email already exists"
    });
  }

  console.error("Registration error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to register user"
  });
}
};


const loginUser = async (req, res) => {
  try {
    // 1. Validate request
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    const { email, password } = validation.data;

    // 2. Find user and explicitly include passwordHash
    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // 3. Compare supplied password with stored hash
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // 4. Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 5. Return safe user information
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in"
    });
  }
};


const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    }
  });
};



module.exports = {
  registerUser,
  loginUser, 
  getCurrentUser
};
