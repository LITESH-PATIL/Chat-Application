import express from "express";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT ?? 3000;


app.use(express.json());




try {
    app.listen(PORT, () => {
        console.log(`Server is listening on Port ${PORT}`)
    })
} catch (error) {
    console.log(`Error : ${error}`)
    process.exit(1);
}


