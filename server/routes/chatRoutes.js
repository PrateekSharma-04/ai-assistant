const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { handleChat } = require("../controllers/chatController");

router.post("/", wrapAsync(handleChat));

module.exports = router;