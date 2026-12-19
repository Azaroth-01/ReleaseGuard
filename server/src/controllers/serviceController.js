
const mongoose = require("mongoose");

const Service = require("../models/Service");
const { serviceSchema } = require("../validators/serviceValidator");

// Build the access condition for the current user
const getAccessFilter = (user) => {
  if (user.role === "admin") {
    return {};
  }

  return { owner: user._id };
};

// CREATE SERVICE
const createService = async (req, res) => {
  try {
    const validation = serviceSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const service = await Service.create({
      ...validation.data,
      owner: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: { service }
    });
  } catch (error) {
    console.error("Create service error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create service"
    });
  }
};

// GET ALL ACCESSIBLE SERVICES
const getServices = async (req, res) => {
  try {
    const services = await Service.find(
      getAccessFilter(req.user)
    )
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      data: { services }
    });
  } catch (error) {
    console.error("Get services error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve services"
    });
  }
};

// GET SINGLE SERVICE
const getServiceById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await Service.findOne({
      _id: req.params.id,
      ...getAccessFilter(req.user)
    }).populate("owner", "name email");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: { service }
    });
  } catch (error) {
    console.error("Get service error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve service"
    });
  }
};

// UPDATE SERVICE
const updateService = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const validation = serviceSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: req.params.id,
        ...getAccessFilter(req.user)
      },
      { $set: validation.data },
      { new: true, runValidators: true }
    ).populate("owner", "name email");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: { service }
    });
  } catch (error) {
    console.error("Update service error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update service"
    });
  }
};

// DELETE SERVICE
const deleteService = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      ...getAccessFilter(req.user)
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully"
    });
  } catch (error) {
    console.error("Delete service error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete service"
    });
  }
};

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
};
