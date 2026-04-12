const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class ListingCategory extends Model {}

ListingCategory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "ListingCategory",
    tableName: "listing_categories",
    timestamps: false,
  }
);

module.exports = ListingCategory;
