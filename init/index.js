require("dotenv").config();

const { sequelize, Listing, ListingCategory } = require("../models");
const initData = require("./data.js");

async function seedDatabase() {
  await sequelize.authenticate();
  await sequelize.sync();

  await ListingCategory.destroy({ where: {} });
  await Listing.destroy({ where: {} });

  for (const item of initData.data) {
    const listing = await Listing.create({
      title: item.title,
      description: item.description,
      price: item.price,
      location: item.location,
      country: item.country,
      imageUrl: item.image?.url,
      imageFilename: item.image?.filename || null,
      latitude: item.geometry?.coordinates?.[1] || 0,
      longitude: item.geometry?.coordinates?.[0] || 0,
      ownerId: 1,
    });

    if (Array.isArray(item.categories) && item.categories.length > 0) {
      await ListingCategory.bulkCreate(
        item.categories.map((category) => ({
          listingId: listing.id,
          category,
        }))
      );
    }
  }

  console.log("Seed data inserted into MySQL");
}

seedDatabase().catch((error) => {
  console.log(error);
});
