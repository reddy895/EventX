let ioInstance = null;

const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`⚡ WebSocket client connected: ${socket.id}`);

    // Join specific event room for real-time updates
    socket.on('join-event', (eventId) => {
      socket.join(`event-${eventId}`);
      console.log(`User ${socket.id} joined room event-${eventId}`);
    });

    // Leave event room
    socket.on('leave-event', (eventId) => {
      socket.leave(`event-${eventId}`);
      console.log(`User ${socket.id} left room event-${eventId}`);
    });

    // Real-time check-in trigger
    socket.on('check-in', (data) => {
      if (data && data.eventId) {
        io.to(`event-${data.eventId}`).emit('attendance-update', data);
      }
    });

    // Live score submission trigger
    socket.on('score-update', (data) => {
      if (data && data.eventId) {
        io.to(`event-${data.eventId}`).emit('leaderboard-update', data);
      }
    });

    // Instant broadcast announcement
    socket.on('announcement', (data) => {
      if (data && data.eventId) {
        io.to(`event-${data.eventId}`).emit('new-announcement', data);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
};

const getIO = () => {
  return ioInstance;
};

// Helper methods to emit from controllers
const emitAttendanceUpdate = (eventId, payload) => {
  if (ioInstance) {
    ioInstance.to(`event-${eventId}`).emit('attendance-update', payload);
    ioInstance.emit('global-attendance-update', payload);
  }
};

const emitLeaderboardUpdate = (eventId, payload) => {
  if (ioInstance) {
    ioInstance.to(`event-${eventId}`).emit('leaderboard-update', payload);
  }
};

const emitAnnouncement = (eventId, payload) => {
  if (ioInstance) {
    ioInstance.to(`event-${eventId}`).emit('new-announcement', payload);
    ioInstance.emit('global-announcement', payload);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitAttendanceUpdate,
  emitLeaderboardUpdate,
  emitAnnouncement,
};
