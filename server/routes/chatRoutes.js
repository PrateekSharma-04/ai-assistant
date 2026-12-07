const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const rateLimit = require("../middleware/rateLimit");
const { handleChat } = require("../controllers/chatController");

router.post("/", rateLimit, wrapAsync(handleChat));

module.exports = router;
