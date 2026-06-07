import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ModuleTitle, Badge } from "../../components/shared/Ui.jsx";

const defaultNotifs = (student) => [
  { _id: "1", title: "Fee Reminder", message: `Tuition fee of pending amount due by ${student?.fees?.tuitionFee?.dueDate}`, type: "reminder", read: false },
  { _id: "2", title: "Payment Confirmation", message: student?.payments?.length ? `Last payment: ${student.payments[0].receiptNo}` : "No payments yet", type: "payment", read: true },
  { _id: "3", title: "Scholarship Update", message: student?.scholarship ? `${student.scholarship.type} — ${student.scholarshipStatus}` : "No scholarship on file", type: "scholarship", read: false },
  { _id: "4", title: "Attendance Alert", message: `Your attendance is ${student?.attendance}%. Maintain above 75%.`, type: "alert", read: true }
];

export default function StudentNotifications() {
  const { student } = useOutletContext();
  const [items, setItems] = useState(defaultNotifs(student));

  const markAllRead = () => setItems((current) => current.map((n) => ({ ...n, read: true })));

  return (
    <>
      <ModuleTitle label="Notifications" title="Alerts, reminders & updates" />
      <div className="tool-row">
        <button className="tiny-btn" onClick={markAllRead}>Mark all read</button>
      </div>
      <div className="stack-list notification-list">
        {items.map((item) => (
          <div className={`mini-row ${item.read ? "" : "unread"}`} key={item._id}>
            <span>
              <b>{item.title}</b>
              <small>{item.message}</small>
            </span>
            <Badge status={item.read ? "read" : "new"}>{item.read ? "read" : "new"}</Badge>
          </div>
        ))}
      </div>
    </>
  );
}
