
import mongoose from "mongoose";

const conectarDB = async (): Promise<void> => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("No se encontró MONGO_URI en el archivo .env");
    }

    await mongoose.connect(mongoUri, {
        dbName: "TecnoMarket"
    });

    console.log("MongoDB Atlas conectado correctamente");
    console.log("Base de datos: TecnoMarket");
};

export default conectarDB;
