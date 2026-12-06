import { io } from "socket.io-client"

const socket = io(import.meta.env.VITE_SOCKET_SERVICE_URL, {
    path: "/api/ws/socket.io",
    withCredentials: true,
    autoConnect: false,
})

socket.on("connect", () => {
    console.log(`Connected socket: ${socket.id}`);
})

socket.on("disconnect", () => {
    console.log(`Disconnected: ${socket.id}`)
})

export default socket;