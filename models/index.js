const sequelize = require("../config/database");
const User = require("./user");
const Listing = require("./listing");
const Review = require("./reviews");
const ListingCategory = require("./listingCategory");

Listing.belongsTo(User, {
  as: "owner",
  foreignKey: "ownerId",
  onDelete: "CASCADE",
});
User.hasMany(Listing, {
  as: "listings",
  foreignKey: "ownerId",
});

Review.belongsTo(User, {
  as: "author",
  foreignKey: "authorId",
  onDelete: "CASCADE",
});
User.hasMany(Review, {
  as: "reviews",
  foreignKey: "authorId",
});

Review.belongsTo(Listing, {
  foreignKey: "listingId",
  onDelete: "CASCADE",
});
Listing.hasMany(Review, {
  as: "reviews",
  foreignKey: "listingId",
  onDelete: "CASCADE",
  hooks: true,
});

Listing.hasMany(ListingCategory, {
  as: "categoryLinks",
  foreignKey: "listingId",
  onDelete: "CASCADE",
  hooks: true,
});
ListingCategory.belongsTo(Listing, {
  foreignKey: "listingId",
  onDelete: "CASCADE",
});

module.exports = {
  sequelize,
  User,
  Listing,
  Review,
  ListingCategory,
};
