
const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
} = require("../controllers/serviceController");

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createService)
  .get(getServices);

router.route("/:id")
  .get(getServiceById)
  .put(updateService)
  .delete(deleteService);

module.exports = router;
