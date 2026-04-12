const { Op } = require("sequelize");
const axios = require("axios");
const { Listing, ListingCategory, Review, User } = require("../models");

function getImagePayload(file) {
  if (!file) {
    return {};
  }

  const isCloudinaryUpload = typeof file.path === "string" && file.path.startsWith("http");
  return {
    imageUrl: isCloudinaryUpload ? file.path : `/uploads/${file.filename}`,
    imageFilename: file.filename,
  };
}

function mapListing(listing) {
  const data = listing.get ? listing.get({ plain: true }) : listing;

  return {
    ...data,
    image: {
      url: data.imageUrl,
      filename: data.imageFilename,
    },
    geometry: {
      coordinates: [data.longitude ?? 0, data.latitude ?? 0],
    },
    categories: data.categoryLinks ? data.categoryLinks.map((item) => item.category) : [],
  };
}

module.exports.index = async (req, res) => {
  const category = req.query.category;
  const search = req.query.search;

  const where = {};
  if (search) {
    where.location = { [Op.like]: `%${search}%` };
  }

  const include = [
    {
      model: ListingCategory,
      as: "categoryLinks",
      required: Boolean(category),
      ...(category ? { where: { category } } : {}),
    },
  ];

  const allListing = await Listing.findAll({
    where,
    include,
    order: [["createdAt", "DESC"]],
  });

  res.render("listings/index", {
    allListing: allListing.map(mapListing),
    activeCategory: category,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

module.exports.showLisiting = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findByPk(id, {
    include: [
      { model: User, as: "owner" },
      {
        model: Review,
        as: "reviews",
        include: [{ model: User, as: "author" }],
      },
      { model: ListingCategory, as: "categoryLinks" },
    ],
  });

  if (!listing) {
    req.flash("error", "Listing does not exist");
    return res.redirect("/listings");
  }

  const cityListings = await Listing.findAll({
    where: {
      location: listing.location,
      id: { [Op.ne]: listing.id },
    },
    include: [
      {
        model: ListingCategory,
        as: "categoryLinks",
        required: false,
      },
    ],
  });

  res.render("listings/show", {
    listing: mapListing(listing),
    cityListings: cityListings.map(mapListing),
  });
};

module.exports.CreatePost = async (req, res) => {
  const listingData = req.body.listing;

  let response;
  try {
    response = await axios.get(
      `https://nominatim.openstreetmap.org/search?q=${listingData.location},${listingData.country}&format=json`,
      {
        headers: { "User-Agent": "StaySphere" },
      }
    );
  } catch (error) {
    console.log("Geocoding error:", error);
    response = { data: [] };
  }

  const coordinates =
    response.data && response.data.length > 0
      ? {
          longitude: Number(response.data[0].lon),
          latitude: Number(response.data[0].lat),
        }
      : {
          longitude: 0,
          latitude: 0,
        };

  const newListing = await Listing.create({
    title: listingData.title,
    description: listingData.description,
    price: Number(listingData.price),
    location: listingData.location,
    country: listingData.country,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    ...getImagePayload(req.file),
    ownerId: req.user.id,
  });

  const categories = Array.isArray(listingData.categories) ? listingData.categories : [];
  if (categories.length > 0) {
    await ListingCategory.bulkCreate(
      categories.map((category) => ({
        listingId: newListing.id,
        category,
      }))
    );
  }

  req.flash("success", "New Listing Created!!");
  res.redirect("/listings");
};

module.exports.EditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByPk(id);

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  let originaImage = listing.imageUrl;
  originaImage = originaImage.replace("/upload", "/upload/,w_250");
  res.render("listings/edit", { listing, originaImage });
};

module.exports.Update = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByPk(id);

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  await listing.update({
    title: req.body.listing.title,
    description: req.body.listing.description,
    price: Number(req.body.listing.price),
    location: req.body.listing.location,
    country: req.body.listing.country,
  });

  if (req.file) {
    await listing.update(getImagePayload(req.file));
  }

  req.flash("success", "Listing Updated!!");
  res.redirect(`/listings/${id}`);
};

module.exports.Delete = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByPk(id);

  if (listing) {
    await listing.destroy();
  }

  req.flash("success", "Listing Deleted!!");
  res.redirect("/listings");
};
