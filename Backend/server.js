require("dotenv").config();
const app = require("./src/app.js");
const connectToDB = require("./src/config/database.js");

connectToDB(); // call connectToDB function.

app.listen(3000 , (req , res) => {
    console.log("Server listening on port 3000");
});
