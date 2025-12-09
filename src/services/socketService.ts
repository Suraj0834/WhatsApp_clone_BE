import { Server } from 'socket.io';


class SocketService {
    private io: Server | null = null;

    public init(io: Server) {
        this.io = io;
    }

    public getIO(): Server {
        if (!this.io) {
            throw new Error('Socket.IO not initialized');
        }
        return this.io;
    }

    public emitToUser(userId: string, event: string, data: any) {
        if (!this.io) return;
        // Emit to all sockets belonging to this user
        // We assume users join a room named with their userId upon connection
        this.io.to(userId).emit(event, data);
    }

    public emitToRoom(roomId: string, event: string, data: any) {
        if (!this.io) return;
        this.io.to(roomId).emit(event, data);
    }

    public isUserOnline(userId: string): boolean {
        // This is a simplified check. For accurate presence, we might need to check connected sockets
        // or use a Redis adapter if scaling.
        if (!this.io) return false;
        const room = this.io.sockets.adapter.rooms.get(userId);
        return !!room && room.size > 0;
    }
}

export const socketService = new SocketService();
