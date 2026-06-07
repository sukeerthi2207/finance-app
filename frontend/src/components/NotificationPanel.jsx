const NotificationPanel = ({ notifications = [] }) => {
  if (!notifications.length) {
    return (
      <div className="panel muted">
        <h3>Notifications</h3>
        <p>No alerts yet. Outbid and winning updates will appear here.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h3>Notifications</h3>
      <div className="notification-list">
        {notifications.map((notification) => (
          <div key={notification._id || `${notification.message}-${notification.createdAt}`} className={`notification ${notification.read ? "read" : ""}`}>
            <strong>{notification.type}</strong>
            <p>{notification.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationPanel;
