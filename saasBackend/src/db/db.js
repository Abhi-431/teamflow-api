import mongoose from "mongoose"
import { DB_NAME } from "../constants.js"

const connectDatabase=async (req,res) => {
    try {
       const connect= await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME} `)
       console.log(`MongoDb Connection: ${connect.connection.host}`) 
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}
export default connectDatabase