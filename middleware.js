const { Listing, Review } = require("./models");
const { listingSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "You must be logged in to create a listing!!");
    return res.redirect("/login");
  }

  return next();
};

module.exports.saveRedirect = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  if (req.body.listing && typeof req.body.listing.categories === "string") {
    req.body.listing.categories = req.body.listing.categories
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  if (!req.body.listing.categories) {
    req.body.listing.categories = [];
  }

  const { error } = listingSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  }

  next();
};

module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findByPk(id);

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  if (!res.locals.currUser || listing.ownerId !== res.locals.currUser.id) {
    req.flash("error", "You don't have permission to do that");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
  const { reviewId, id } = req.params;
  const review = await Review.findByPk(reviewId);

  if (!review) {
    req.flash("error", "Review does not exist!");
    return res.redirect(`/listings/${id}`);
  }

  if (!res.locals.currUser || review.authorId !== res.locals.currUser.id) {
    req.flash("error", "You are not the Owner of the Review!!");
    return res.redirect(`/listings/${id}`);
  }

  next();
};
