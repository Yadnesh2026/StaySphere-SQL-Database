const express = require("express");
const passport = require("passport");

const wrapAsync = require("../utils/wrapAsync");
const { saveRedirect } = require("../middleware.js");
const userController = require("../controllers/users.js");

const router = express.Router();

router.route("/signup")
  .get(userController.RenderSignUpForm)
  .post(wrapAsync(userController.SignUp));

router.route("/login")
  .get(userController.RenderLoginForm)
  .post(
    saveRedirect,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.Login
  );

router.get("/logout", userController.Logout);

module.exports = router;
