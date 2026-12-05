// OWNER: P1

// DONE: Keep sequelize + User from library. Replace Book with Item (name, description, image_url).
// DONE: Add Vote (value, comment). Associations: User hasMany Vote, Item hasMany Vote, Vote belongsTo both.
// P4 will later change ONLY the connection lines for the hosted database.

import { Sequelize, DataTypes } from "sequelize";


//Railway connection stuff
export let sequelize;
if (process.env.DATABASE_URL !== undefined) {
    sequelize = new Sequelize(process.env.DATABASE_URL, {
        dialect: "postgres",
        logging: false,
    });
}else {
    sequelize = new Sequelize({
        dialect: "sqlite",
        storage: "svumerch.db",
        logging: false,
    });
}


export const Item = sequelize.define("Item", {
    name:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    description:{
        type : DataTypes.TEXT,
    },
    image_url:{
        type: DataTypes.STRING,
        allowNull: false,
    },

}, {
    tableName: "items",
    timestamps: false,
});

export const Vote = sequelize.define("Vote", {
    value: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    comment: {
        type: DataTypes.TEXT,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    itemId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
}, {
    tableName: "votes",
    timestamps: false,
    indexes: [{ unique: true, fields: ["userId", "itemId"] }],
})

export const User = sequelize.define("User", {
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
}, {
    tableName: "users",
    timestamps: false,
});

User.hasMany(Vote, { foreignKey: "userId" });
Vote.belongsTo(User, { foreignKey: "userId" });
Item.hasMany(Vote, { foreignKey: "itemId" });
Vote.belongsTo(Item, { foreignKey: "itemId" });
