import io from 'socket.io-client';
import { BaseURLSocket } from '../config';
class SocketService {
  socket = null;
  connect(userId) {
    // console.log('CONNECTING SOCKET WITH USER ID:', userId);
    if (this.socket?.connected) {
      return;
    }
    this.socket = io(BaseURLSocket, {
      transports: ['websocket'],
      reconnection: true,
      query: {
        userId: userId,
      },
    });
    this.socket.on('connect', () => {
    //   console.log('SOCKET CONNECTED', this.socket.id);
    });
    this.socket.on('disconnect', reason => {
    //   console.log('SOCKET DISCONNECTED', reason);
    });
  }

  disconnect() {

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

  }

  emit(event, data) {

    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }

  }

}

export default new SocketService();