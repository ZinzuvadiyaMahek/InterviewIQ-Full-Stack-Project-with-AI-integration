require("dotenv").config();
const app = require("./src/app.js");
const connectToDB = require("./src/config/database.js");

const PORT = process.env.PORT || 3000;

connectToDB(); // call connectToDB function.

app.listen(PORT , (req , res) => {
    console.log("Server listening on port 3000");
});
