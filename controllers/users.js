const bcrypt = require("bcrypt");
const { User } = require("../models");

module.exports.RenderSignUpForm = async (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.SignUp = async (req, res, next) => {
  try {
    const { username, password, email } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });

    req.login(user.get({ plain: true }), (err) => {
      if (err) {
        return next(err);
      }

      req.flash("success", "Welcome to StaySphere!!");
      res.redirect("/listings");
    });
  } catch (error) {
    req.flash("error", "This user is already registered");
    res.redirect("/signup");
  }
};

module.exports.RenderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.Login = async (req, res) => {
  req.flash("success", "Welcome to StaySphere");
  const redirectUrl = req.session.redirectUrl || "/listings";
  delete req.session.redirectUrl;
  res.redirect(redirectUrl);
};

module.exports.Logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    req.flash("success", "You are logged out!! ");
    res.redirect("/listings");
  });
};
