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
            
            let encryptionData;
            if (typeof message === 'object' && message.ciphertext) {
                // It's an encrypted payload
                encryptionData = {
                    iv: message.iv,
                    ciphertext: message.ciphertext,
                    tag: message.tag
                };
            } else {
                console.error("Received non-encrypted message, ignoring save to DB");
                return;
            }

            await saveMessage(message.sender, room, encryptionData);
            
            io.to(room).emit("receive_message", message);
            console.log(`Emitted receive_message to room ${room}`);

            // Also emit to recipient's personal room for notifications/list updates
            const [wallet1, wallet2] = room.split('_');
            const recipient = wallet1 === message.sender.toLowerCase() ? wallet2 : wallet1; // Ensure sender comparison is safe
            // Note: room is already constructed from lowercased addresses by frontend, so wallet1/wallet2 are lowercase.
            
            if (recipient) {
                io.to(recipient).emit("receive_notification", message);
                console.log(`Emitted receive_notification to recipient ${recipient}`);
            }
        });

        socket.on("disconnect", () => {
            console.log("user disconnected");
        });
    });

    return io;
};
