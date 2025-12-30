import express from "express";
import http from "http";

import jwt from "jsonwebtoken";
import cors from "cors";
import { db } from "./db";
import { sql } from "drizzle-orm";

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

import authRoutes from "./routes/auth";
import userRoutes from "./routes/user";
import messageRoutes from "./routes/message";

app.use("/api/wallet", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/messages", messageRoutes);


const PORT = process.env.PORT || 5000;

import { initializeSocket } from "./socket";

const io = initializeSocket(server);

app.get("/", (req: any, res: any) => {
    res.send("Hello World!");
});


server.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    
    try {
        const result = await db.execute(sql`SELECT NOW()`);
        console.log("✅ Database connected successfully:", result.rows[0]);
    } catch (error) {
        console.error("❌ Database connection failed:", error);
    }
});
