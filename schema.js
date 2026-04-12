const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    price: Joi.number().required().min(0),
    categories: Joi.array()
      .items(
        Joi.string().valid(
          "trending",
          "rooms",
          "iconic-cities",
          "pools",
          "camping",
          "farms",
          "metro",
          "domes",
          "5-star"
        )
      )
      .default([]),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});
