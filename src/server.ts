import app from "./app";
import envConfig from "./app/envConfig";
import { db } from "./prisma/db";

const port = envConfig.port;

const main = async () => {
	try {
        // ----connecting db
        await db.connect()
        console.log("database connected");
        


		// ----running server
		app.listen(port, () => {
			console.log(`server running on localhost ${port}`);
		});
	} catch (error) {
		console.error("Error starting the server:", error);
        await db.close()
		process.exit(1);
	}
};

main();
