// type es "error" o "success" y se usa como clase CSS (ver styles/base.css)
const Notification = ({ message, type }) => {
  if (message === null) {
    return null;
  }

  return <div className={`notification ${type}`}>{message}</div>;
};

export default Notification;
