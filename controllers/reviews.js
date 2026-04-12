const { Listing, Review } = require("../models");

module.exports.CreateReview = async (req, res) => {
  const listing = await Listing.findByPk(req.params.id);

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  await Review.create({
    comment: req.body.review.comment,
    rating: Number(req.body.review.rating),
    authorId: req.user.id,
    listingId: listing.id,
  });

  req.flash("success", "New Review Created!!");
  res.redirect(`/listings/${listing.id}`);
};

module.exports.Delete = async (req, res) => {
  const { id, reviewId } = req.params;

  await Review.destroy({
    where: {
      id: reviewId,
      listingId: id,
    },
  });

  req.flash("success", "Review Deleted!!");
  res.redirect(`/listings/${id}`);
};
