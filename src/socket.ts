import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { saveMessage } from "./services/messageService";

export const initializeSocket = (server: HttpServer) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
        },
    });

    io.on("connection", (socket) => {
        console.log("a user connected:", socket.id);

        socket.on("join_room", (room) => {
            socket.join(room);
            console.log(`User ${socket.id} joined room: ${room}`);
        });

        socket.on("send_message", async (data) => {
            const { room, message } = data;
            console.log(`Received message in room ${room}:`, message);
            
            // Save to DB
            await saveMessage(message.sender, message.content, room);
            
            io.to(room).emit("receive_message", message);
            console.log(`Emitted receive_message to room ${room}`);
        });

        socket.on("disconnect", () => {
            console.log("user disconnected");
        });
    });

    return io;
};
