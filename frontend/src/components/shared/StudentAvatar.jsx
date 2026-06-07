import { studentAvatar } from "../../utils/finance.js";

export default function StudentAvatar({ name, size = 40 }) {
  return (
    <span className="student-avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {studentAvatar(name)}
    </span>
  );
}
