import React, { useState, useMemo, useEffect, useCallback } from "react";

// --- 1. CONFIGURATION AND CONSTANTS ---

// New Color Palette (Based on user's gradient request)
const GRADIENT_START = "#FF8C42"; // Orange
const GRADIENT_END = "#E84E40"; // Red/Orange
const COLOR_PRIMARY = "#5E35B1"; // Deep Purple - Secondary accent/text color (Was Mid Blue)
const COLOR_BACKGROUND = "#F5F7FA"; // Very Light Grey Blue - Main page background
const COLOR_SECONDARY_LIGHT = "#FFFFFF"; // White - Card/Panel Background
const COLOR_TEXT_DARK = "#333333"; // Primary Text Color
const COLOR_SUCCESS = "#4CAF50";
const COLOR_ERROR = "#F44336";
const COLOR_WARNING = GRADIENT_START; // Orange used for warning/admin adds

const LOGO_URL =
  "https://i.ibb.co.com/0VnHqPLy/IST-logo-small-pgwfg6hbe67ua0cktiolz21gbt9o7dz9s2miewh91c.png";

// --- STYLES UTILITIES ---
const GRADIENT_BUTTON_STYLE = {
  background: `linear-gradient(to right, ${GRADIENT_START}, ${GRADIENT_END})`,
  color: "white",
  fontFamily: "inherit",
};

// --- MOCK DATA (Updated to include Department Hierarchy) ---
const initialStudents = []; // No initial students

// Department and Course Hierarchy
const initialCourses = [
  {
    name: "CSE",
    courses: [
      "Software Engineering",
      "Embedded System",
      "Theory of Computation",
      "Computer Networking",
    ],
  },
  { name: "BBA", courses: ["Financial Management", "Marketing Principles"] },
  { name: "ECE", courses: ["Digital Logic Design", "Communication Systems"] },
];
const initialAttendance = {};

// --- UTILITIES ---

const getTodayDate = () => new Date().toISOString().split("T")[0];

const StatusBadge = ({ status }) => {
  const baseStyle = "px-3 py-1 text-xs font-medium rounded-full";
  switch (status) {
    case "P":
      return (
        <span className={`${baseStyle} bg-green-500 text-white`}>Present</span>
      );
    case "A":
      return (
        <span className={`${baseStyle} bg-red-500 text-white`}>Absent</span>
      );
    case "L":
      return (
        <span className={`${baseStyle} bg-yellow-500 text-white`}>Late</span>
      );
    default:
      return (
        <span className={`${baseStyle} bg-gray-300 text-gray-700`}>N/A</span>
      );
  }
};

// --- 2. LOGIN COMPONENTS ---

const SpecificRoleLoginForm = ({
  role,
  loginData,
  setLoginData,
  handleLogin,
  error,
  accentColor,
}) => {
  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const isUser = isTeacher || role === "admin";

  const handleChange = (e) => {
    setLoginData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fields = useMemo(() => {
    let baseFields = [];
    if (isStudent) {
      baseFields.push({ name: "name", type: "text", placeholder: "Name" });
      baseFields.push({
        name: "roll",
        type: "text",
        placeholder: "Roll Number (Integer)",
      });
    } else if (isUser) {
      baseFields.push({
        name: isTeacher ? "username" : "email",
        type: "text",
        placeholder: isTeacher ? "Username (Text)" : "Email (Valid format)",
      });
    }
    baseFields.push({
      name: "password",
      type: "password",
      placeholder: "Password",
    });
    return baseFields;
  }, [isStudent, isTeacher, isUser]);

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      {error && (
        <div
          className="p-3 rounded-lg text-sm font-medium"
          style={{ backgroundColor: COLOR_ERROR, color: "white" }}
        >
          {error}
        </div>
      )}
      {fields.map((field) => (
        <input
          key={field.name}
          type={field.type}
          name={field.name}
          value={loginData[field.name] || ""}
          onChange={handleChange}
          placeholder={field.placeholder}
          required
          className="w-full p-3 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            fontFamily: "inherit",
            "--tw-ring-color": COLOR_PRIMARY, // Use deep purple for focus ring
          }}
        />
      ))}
      <button
        type="submit"
        className="w-full p-3 rounded-lg font-bold shadow-md transition duration-200 hover:opacity-90"
        style={GRADIENT_BUTTON_STYLE} // Use Gradient
      >
        Log In as {role.charAt(0).toUpperCase() + role.slice(1)}
      </button>
    </form>
  );
};

const LoginScreen = ({ handleLoginSuccess }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [loginData, setLoginData] = useState({});
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    const password = loginData.password;
    if (!password || password.length < 1) {
      setError("Password cannot be empty.");
      return;
    }

    let userKey = null;

    if (selectedRole === "admin") {
      if (!loginData.email) return setError("Email is required.");
      userKey = loginData.email;
    } else if (selectedRole === "teacher") {
      if (!loginData.username) return setError("Username is required.");
      userKey = loginData.username;
    } else if (selectedRole === "student") {
      if (!loginData.name || !loginData.roll)
        return setError("Name and Roll Number are required.");

      if (isNaN(parseInt(loginData.roll)) || loginData.roll.trim() === "") {
        return setError("Roll Number must be a number.");
      }
      userKey = loginData.roll;
    }

    // Successful Mock Login
    handleLoginSuccess({
      role: selectedRole,
      name: loginData.name || loginData.username || "Admin User",
      email: loginData.email || null,
      roll: loginData.roll || null,
      key: userKey,
    });
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setLoginData({});
    setError("");
  };

  const RoleSelector = () => (
    <div className="flex flex-col space-y-4">
      {["admin", "teacher", "student"].map((role) => (
        <button
          key={role}
          onClick={() => handleRoleSelect(role)}
          className="p-4 rounded-xl font-bold text-lg shadow-md transition duration-200 hover:opacity-90"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          Log In as {role.charAt(0).toUpperCase() + role.slice(1)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex justify-center items-center min-h-[85vh]">
      <div
        className="w-full max-w-md p-8 rounded-xl shadow-2xl"
        style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
      >
        <h2
          className="text-3xl font-bold text-center mb-6"
          style={{ color: COLOR_TEXT_DARK, fontFamily: "inherit" }}
        >
          {selectedRole
            ? `${
                selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)
              } Login`
            : "Select Role"}
        </h2>

        {!selectedRole && <RoleSelector />}

        {selectedRole && (
          <>
            <SpecificRoleLoginForm
              role={selectedRole}
              loginData={loginData}
              setLoginData={setLoginData}
              handleLogin={handleLogin}
              error={error}
              accentColor={COLOR_PRIMARY}
            />
            <button
              onClick={() => handleRoleSelect(null)}
              className="mt-4 w-full p-2 rounded-lg text-sm font-medium transition duration-200 hover:opacity-80 border"
              style={{
                borderColor: COLOR_PRIMARY,
                backgroundColor: COLOR_SECONDARY_LIGHT,
                color: COLOR_PRIMARY,
              }}
            >
              Back to Role Selection
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// --- 3. CORE APPLICATION VIEWS ---

const DashboardView = ({
  currentUser,
  students,
  attendanceRecords,
  setActiveView,
}) => {
  const studentCount = students.length;
  const totalClasses = Object.keys(attendanceRecords).length;

  const getAttendanceSummary = useMemo(() => {
    let summary = { P: 0, A: 0, L: 0, Total: 0 };
    Object.values(attendanceRecords).forEach((day) => {
      Object.values(day).forEach((status) => {
        if (status === "P") summary.P++;
        if (status === "A") summary.A++;
        if (status === "L") summary.L++;
        summary.Total++;
      });
    });
    return summary;
  }, [attendanceRecords]);

  const percentageP =
    getAttendanceSummary.Total > 0
      ? ((getAttendanceSummary.P + getAttendanceSummary.L) /
          getAttendanceSummary.Total) *
        100
      : 0;
  // const percentageA = 100 - percentageP; // Not used in display

  const isTeacher = currentUser.role === "teacher";

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold" style={{ color: COLOR_TEXT_DARK }}>
        Dashboard
      </h2>

      {/* Quick Stats and Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Students Card */}
        <div
          className="p-6 rounded-xl shadow-lg"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderLeft: `5px solid ${COLOR_PRIMARY}`,
          }}
        >
          <h3
            className="text-lg font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Total Students
          </h3>
          <p
            className="text-4xl font-extrabold mt-2"
            style={{ color: COLOR_PRIMARY }}
          >
            {studentCount}
          </p>
        </div>

        {/* Total Classes Card */}
        <div
          className="p-6 rounded-xl shadow-lg"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderLeft: `5px solid ${COLOR_PRIMARY}`,
          }}
        >
          <h3
            className="text-lg font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Total Classes Recorded
          </h3>
          <p
            className="text-4xl font-extrabold mt-2"
            style={{ color: COLOR_PRIMARY }}
          >
            {totalClasses}
          </p>
        </div>

        {/* Attendance Percentage Card (Simple Pie Chart Vibe) */}
        <div
          className="p-6 rounded-xl shadow-lg flex flex-col justify-between"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderLeft: `5px solid ${COLOR_PRIMARY}`,
          }}
        >
          <h3
            className="text-lg font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Overall Attendance Rate
          </h3>
          <div className="flex items-center space-x-4 mt-2">
            <div
              className="w-16 h-16 rounded-full relative shadow-inner"
              style={{
                background: `conic-gradient(${COLOR_SUCCESS} 0% ${percentageP.toFixed(
                  0
                )}%, ${COLOR_ERROR} ${percentageP.toFixed(0)}% 100%)`,
              }}
            >
              <div
                className="absolute inset-2 rounded-full flex items-center justify-center"
                style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
              >
                <span
                  className="text-xs font-bold"
                  style={{ color: COLOR_TEXT_DARK }}
                >
                  {percentageP.toFixed(0)}%
                </span>
              </div>
            </div>
            <div
              className="text-xl font-extrabold"
              style={{ color: COLOR_PRIMARY }}
            >
              {percentageP.toFixed(1)}%
              <p
                className="text-sm font-medium"
                style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
              >
                Present/Late
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Teacher/Admin Specific Notices */}
      {isTeacher && students.length > 0 && (
        <div
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "#D1E7FD",
            border: `1px solid #99C4F0`,
            color: COLOR_TEXT_DARK,
          }}
        >
          <p className="font-semibold">Teacher Action Required:</p>
          <p className="text-sm">
            Go to the "Take Attendance" or "Course Overview" tab to manage
            courses and mark attendance.
          </p>
        </div>
      )}

      {currentUser.role === "admin" && (
        <div
          className="p-4 rounded-xl"
          style={{
            backgroundColor: "#F8D7DA",
            border: `1px solid #F5C6CB`,
            color: COLOR_TEXT_DARK,
          }}
        >
          <p className="font-semibold">Admin Notice:</p>
          <p className="text-sm">
            Use the "Admin Management" tab to add students and courses.
          </p>
        </div>
      )}
    </div>
  );
};

const StudentDashboard = ({
  currentUser,
  students,
  attendanceRecords,
  setActiveView,
}) => {
  const studentRoll = currentUser.roll;
  const studentName = currentUser.name || `Student ${studentRoll}`;

  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let totalClassesRecorded = 0;

  for (const date in attendanceRecords) {
    const status = attendanceRecords[date][studentRoll];
    if (status) {
      totalClassesRecorded++;
      if (status === "P") presentCount++;
      if (status === "A") absentCount++;
      if (status === "L") lateCount++;
    }
  }

  const attendancePercentage =
    totalClassesRecorded > 0
      ? ((presentCount + lateCount) / totalClassesRecorded) * 100
      : 0;

  const isLowAttendance = attendancePercentage < 75 && totalClassesRecorded > 0;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold" style={{ color: COLOR_PRIMARY }}>
        Welcome, {studentName} ({studentRoll})
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Classes */}
        <div
          className="p-4 rounded-xl shadow-md text-center"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderBottom: `3px solid ${COLOR_TEXT_DARK}`,
          }}
        >
          <p
            className="text-xl font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Total Classes
          </p>
          <p
            className="text-3xl font-extrabold"
            style={{ color: COLOR_PRIMARY }}
          >
            {totalClassesRecorded}
          </p>
        </div>
        {/* Present Count */}
        <div
          className="p-4 rounded-xl shadow-md text-center"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderBottom: `3px solid ${COLOR_SUCCESS}`,
          }}
        >
          <p
            className="text-xl font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Present
          </p>
          <p className="text-3xl font-extrabold text-green-600">
            {presentCount}
          </p>
        </div>
        {/* Absent Count */}
        <div
          className="p-4 rounded-xl shadow-md text-center"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderBottom: `3px solid ${COLOR_ERROR}`,
          }}
        >
          <p
            className="text-xl font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Absent
          </p>
          <p className="text-3xl font-extrabold text-red-600">{absentCount}</p>
        </div>
        {/* Percentage */}
        <div
          className="p-4 rounded-xl shadow-md text-center"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderBottom: `3px solid ${COLOR_PRIMARY}`,
          }}
        >
          <p
            className="text-xl font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Attendance %
          </p>
          <p
            className="text-3xl font-extrabold"
            style={{
              color: attendancePercentage >= 75 ? COLOR_SUCCESS : COLOR_ERROR,
            }}
          >
            {attendancePercentage.toFixed(1)}%
          </p>
        </div>
      </div>

      {isLowAttendance && (
        <div
          className="p-4 rounded-lg font-medium text-lg border-2"
          style={{
            borderColor: COLOR_ERROR,
            backgroundColor: "#FFEBEE",
            color: COLOR_ERROR,
          }}
        >
          Warning: Your attendance is below 75%. Please attend classes
          regularly.
        </div>
      )}

      {/* Detailed Attendance List */}
      <ViewAttendance
        studentId={studentRoll}
        students={students}
        attendanceRecords={attendanceRecords}
      />

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("student_dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

// New component for Enrollment inside MarkAttendance
const CourseEnrollmentForm = ({
  selectedCourse,
  setStudents,
  showToast,
  COLOR_PRIMARY,
  COLOR_BACKGROUND,
  COLOR_TEXT_DARK,
  COLOR_SUCCESS,
  COLOR_SECONDARY_LIGHT,
}) => {
  const [newStudent, setNewStudent] = useState({ id: "", name: "" });

  const handleEnrollStudent = (e) => {
    e.preventDefault();
    const { id, name } = newStudent;

    if (!id || !name) {
      showToast("Roll and Name are required for enrollment.", "error");
      return;
    }
    if (isNaN(parseInt(id))) {
      showToast("Roll Number must be a number.", "error");
      return;
    }

    setStudents((prevStudents) => {
      const exists = prevStudents.some((s) => s.id === id);

      if (exists) {
        // If student exists but is not in this course, update their course
        if (
          prevStudents.some((s) => s.id === id && s.course !== selectedCourse)
        ) {
          showToast(
            `Student ${name} (${id}) enrolled in ${selectedCourse}.`,
            "success"
          );
          return prevStudents.map((s) =>
            s.id === id ? { ...s, course: selectedCourse } : s
          );
        } else if (
          prevStudents.some((s) => s.id === id && s.course === selectedCourse)
        ) {
          showToast(
            `Student ${name} (${id}) is already enrolled in this course.`,
            "info"
          );
          return prevStudents;
        }
      }

      // If student doesn't exist, create a new one
      showToast(
        `New Student ${name} (${id}) enrolled in ${selectedCourse}.`,
        "success"
      );
      return [...prevStudents, { id, name, course: selectedCourse }];
    });

    setNewStudent({ id: "", name: "" });
  };

  return (
    <div
      className="p-6 rounded-xl shadow-md border-2"
      style={{
        borderColor: COLOR_SUCCESS,
        backgroundColor: COLOR_SECONDARY_LIGHT,
      }}
    >
      <h4
        className="text-xl font-semibold mb-4"
        style={{ color: COLOR_TEXT_DARK }}
      >
        Enroll Student to {selectedCourse}
      </h4>
      <form onSubmit={handleEnrollStudent} className="flex flex-col space-y-3">
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={newStudent.name}
          onChange={(e) =>
            setNewStudent((prev) => ({ ...prev, name: e.target.value }))
          }
          required
          className="p-2 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            "--tw-ring-color": COLOR_PRIMARY,
            fontFamily: "inherit",
          }}
        />
        <input
          type="text"
          name="id"
          placeholder="Roll Number"
          value={newStudent.id}
          onChange={(e) =>
            setNewStudent((prev) => ({ ...prev, id: e.target.value }))
          }
          required
          className="p-2 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            "--tw-ring-color": COLOR_PRIMARY,
            fontFamily: "inherit",
          }}
        />
        <button
          type="submit"
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
          style={{ backgroundColor: COLOR_SUCCESS, fontFamily: "inherit" }}
        >
          Enroll / Update Course
        </button>
      </form>
    </div>
  );
};

const MarkAttendance = ({
  students,
  attendanceRecords,
  setAttendanceRecords,
  showToast,
  courses,
  setStudents,
  setActiveView,
}) => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [selectedDepartment, setSelectedDepartment] = useState(""); // New state for Department
  const [selectedCourse, setSelectedCourse] = useState("");
  const today = getTodayDate();

  // Get available courses based on selected department
  const availableCourses = useMemo(() => {
    const dept = courses.find((d) => d.name === selectedDepartment);
    return dept ? dept.courses : [];
  }, [courses, selectedDepartment]);

  const filteredStudents = useMemo(
    () => students.filter((s) => s.course === selectedCourse),
    [students, selectedCourse]
  );

  const currentDayAttendance = attendanceRecords[selectedDate] || {};

  const handleDeptChange = (e) => {
    setSelectedDepartment(e.target.value);
    setSelectedCourse(""); // Reset course when department changes
  };

  const handleMarkAttendance = useCallback(
    (studentId, status) => {
      setAttendanceRecords((prevRecords) => {
        const newRecords = {
          ...prevRecords,
          [selectedDate]: {
            ...prevRecords[selectedDate],
            [studentId]: status,
          },
        };
        showToast(
          `Attendance marked for Student ID ${studentId} on ${selectedDate} as ${status}`,
          "success"
        );
        return newRecords;
      });
    },
    [selectedDate, setAttendanceRecords, showToast]
  );

  return (
    <div
      className="p-6 rounded-xl shadow-lg"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <h2
        className="text-2xl font-semibold mb-6 border-b pb-4"
        style={{ color: COLOR_TEXT_DARK, borderColor: COLOR_TEXT_DARK }}
      >
        Take Attendance
      </h2>

      {/* Course Selection and Date Cards (Updated for Hierarchy) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Course/Department Selection Card */}
        <div
          className="p-4 rounded-xl shadow-md border space-y-3"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderColor: COLOR_PRIMARY,
          }}
        >
          <label
            className="block text-sm font-medium"
            style={{ color: COLOR_TEXT_DARK }}
          >
            1. Select Department
          </label>
          <select
            value={selectedDepartment}
            onChange={handleDeptChange}
            className="p-2 border rounded-lg focus:ring-2 transition duration-150 w-full"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          >
            <option value="">-- Choose Department --</option>
            {courses.map((dept) => (
              <option key={dept.name} value={dept.name}>
                {dept.name}
              </option>
            ))}
          </select>

          {selectedDepartment && (
            <>
              <label
                className="block text-sm font-medium pt-3"
                style={{ color: COLOR_TEXT_DARK }}
              >
                2. Select Course
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                disabled={!selectedDepartment}
                className="p-2 border rounded-lg focus:ring-2 transition duration-150 w-full"
                style={{
                  borderColor: COLOR_TEXT_DARK,
                  backgroundColor: selectedDepartment
                    ? COLOR_BACKGROUND
                    : "#E0E0E0",
                  color: COLOR_TEXT_DARK,
                  "--tw-ring-color": COLOR_PRIMARY,
                  fontFamily: "inherit",
                }}
              >
                <option value="">-- Choose Course --</option>
                {availableCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {/* Date Selection Card */}
        <div
          className="p-4 rounded-xl shadow-md border"
          style={{
            backgroundColor: COLOR_SECONDARY_LIGHT,
            borderColor: COLOR_PRIMARY,
          }}
        >
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: COLOR_TEXT_DARK }}
          >
            3. Select Date
          </label>
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="p-2 border rounded-lg focus:ring-2 transition duration-150 w-full"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          />
        </div>
      </div>

      {/* Dynamic Content: Enrollment and Attendance List */}
      {selectedCourse && (
        <div className="space-y-6 mt-6">
          <h3 className="text-2xl font-bold" style={{ color: COLOR_PRIMARY }}>
            Actions for: {selectedCourse}
          </h3>

          {/* 1. Enrollment Option */}
          <CourseEnrollmentForm
            selectedCourse={selectedCourse}
            setStudents={setStudents}
            showToast={showToast}
            COLOR_PRIMARY={COLOR_PRIMARY}
            COLOR_BACKGROUND={COLOR_BACKGROUND}
            COLOR_TEXT_DARK={COLOR_TEXT_DARK}
            COLOR_SUCCESS={COLOR_SUCCESS}
            COLOR_SECONDARY_LIGHT={COLOR_SECONDARY_LIGHT}
          />

          {/* 2. Attendance List */}
          <div
            className="space-y-4 max-h-96 overflow-y-auto pr-2 pt-4 border-t"
            style={{ borderColor: COLOR_TEXT_DARK }}
          >
            <h4
              className="text-xl font-semibold mb-4"
              style={{ color: COLOR_TEXT_DARK }}
            >
              Mark Attendance
            </h4>
            {filteredStudents.length === 0 ? (
              <p
                className="text-center py-8"
                style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
              >
                No students are enrolled in the selected course (
                {selectedCourse}). Enroll students above to begin.
              </p>
            ) : (
              filteredStudents.map((student) => {
                const status = currentDayAttendance[student.id];
                const isMarked = status !== undefined;
                return (
                  <div
                    key={student.id}
                    className={`flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-xl transition duration-150 shadow-md`}
                    style={{
                      backgroundColor: COLOR_BACKGROUND,
                      border: `1px solid ${
                        isMarked ? COLOR_PRIMARY : COLOR_SECONDARY_LIGHT
                      }`,
                    }}
                  >
                    <div
                      className="text-lg font-medium"
                      style={{ color: COLOR_TEXT_DARK }}
                    >
                      {student.name} ({student.id}) - {student.course}
                    </div>
                    <div className="flex flex-wrap gap-2 md:space-x-2 mt-2 md:mt-0">
                      {["P", "A", "L"].map((s) => (
                        <button
                          key={s}
                          onClick={() => handleMarkAttendance(student.id, s)}
                          className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 text-white
                                                ${
                                                  status === s
                                                    ? "ring-2 ring-offset-1 ring-offset-white shadow-md transform scale-105"
                                                    : "hover:opacity-80 opacity-90"
                                                }
                                                ${
                                                  s === "P"
                                                    ? "bg-green-600"
                                                    : s === "A"
                                                    ? "bg-red-600"
                                                    : "bg-yellow-600"
                                                }
                                            `}
                          style={{
                            "--tw-ring-color": COLOR_PRIMARY,
                            fontFamily: "inherit",
                          }}
                        >
                          {s === "P"
                            ? "Present"
                            : s === "A"
                            ? "Absent"
                            : "Leave"}
                        </button>
                      ))}
                      {isMarked && (
                        <button
                          onClick={() =>
                            handleMarkAttendance(student.id, undefined)
                          }
                          className="px-3 py-1 text-sm transition duration-150 border rounded-lg hover:opacity-80"
                          style={{
                            borderColor: COLOR_PRIMARY,
                            backgroundColor: COLOR_SECONDARY_LIGHT,
                            color: COLOR_PRIMARY,
                            fontFamily: "inherit",
                          }}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {!selectedCourse && (
        <p
          className="text-center py-8"
          style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
        >
          Please select a Department and a Course from the options above to
          manage enrollment and take attendance.
        </p>
      )}

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

const ViewAttendance = ({
  studentId,
  students,
  attendanceRecords,
  setActiveView,
}) => {
  const isStudentView = !!studentId;
  const recordsToDisplay = useMemo(() => {
    let list = [];
    if (isStudentView) {
      for (const date in attendanceRecords) {
        for (const id in attendanceRecords[date]) {
          if (id === studentId) {
            const status = attendanceRecords[date][id];
            const student = students.find((s) => s.id === id);
            list.push({
              date,
              studentName: student?.name || "N/A",
              status,
              course: student?.course || "N/A",
            });
          }
        }
      }
    } else {
      for (const date in attendanceRecords) {
        for (const id in attendanceRecords[date]) {
          const student = students.find((s) => s.id === id);
          if (student) {
            list.push({
              date,
              studentName: student.name,
              course: student.course,
              status: attendanceRecords[date][id],
            });
          }
        }
      }
    }
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [studentId, students, attendanceRecords, isStudentView]);

  const displayTitle = isStudentView
    ? `My Attendance Records (Roll: ${studentId})`
    : "All Attendance Records";

  return (
    <div
      className="p-6 rounded-xl shadow-lg h-full overflow-hidden flex flex-col"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <h2
        className="text-2xl font-semibold mb-6 border-b pb-4"
        style={{ color: COLOR_TEXT_DARK, borderColor: COLOR_TEXT_DARK }}
      >
        {displayTitle}
      </h2>
      <div className="overflow-x-auto flex-grow">
        <table
          className="min-w-full divide-y"
          style={{ borderColor: COLOR_TEXT_DARK }}
        >
          <thead style={{ backgroundColor: COLOR_BACKGROUND }}>
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                style={{ color: COLOR_TEXT_DARK }}
              >
                Date
              </th>
              {!isStudentView && (
                <th
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                  style={{ color: COLOR_TEXT_DARK }}
                >
                  Student Name
                </th>
              )}
              <th
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider"
                style={{ color: COLOR_TEXT_DARK }}
              >
                Course
              </th>
              <th
                className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider"
                style={{ color: COLOR_TEXT_DARK }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}>
            {recordsToDisplay.length === 0 ? (
              <tr>
                <td
                  colSpan={isStudentView ? 3 : 4}
                  className="px-6 py-4 text-center"
                  style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
                >
                  No attendance records found.
                </td>
              </tr>
            ) : (
              recordsToDisplay.map((record, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50 transition duration-150"
                  style={{ borderBottom: `1px solid ${COLOR_BACKGROUND}` }}
                >
                  <td
                    className="px-6 py-4 whitespace-nowrap text-sm font-medium"
                    style={{ color: COLOR_TEXT_DARK }}
                  >
                    {record.date}
                  </td>
                  {!isStudentView && (
                    <td
                      className="px-6 py-4 whitespace-nowrap text-sm"
                      style={{ color: COLOR_TEXT_DARK }}
                    >
                      {record.studentName}
                    </td>
                  )}
                  <td
                    className="px-6 py-4 whitespace-nowrap text-sm"
                    style={{ color: COLOR_TEXT_DARK }}
                  >
                    {record.course || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <StatusBadge status={record.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() =>
            setActiveView(isStudentView ? "student_dashboard" : "dashboard")
          }
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

// --- COURSE VIEW COMPONENTS (Handling Nested Navigation) ---

const CourseActionPanel = ({
  students,
  selectedCourse,
  currentUser,
  setActiveView,
  showToast,
}) => {
  const isTeacher = currentUser.role === "teacher";

  // Student Count for this course
  const enrolledStudentsCount = students.filter(
    (s) => s.course === selectedCourse
  ).length;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold" style={{ color: COLOR_TEXT_DARK }}>
        {selectedCourse}
      </h3>
      <p className="text-lg font-medium" style={{ color: COLOR_PRIMARY }}>
        Enrolled Students: {enrolledStudentsCount}
      </p>

      {/* Teacher Actions: Take Attendance Button */}
      {(isTeacher || currentUser.role === "admin") && (
        <button
          onClick={() => setActiveView("take_attendance")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 w-full"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          Take Attendance / Manage Enrollment for {selectedCourse}
        </button>
      )}

      {/* List of Enrolled Students (Mock) */}
      <div
        className="p-6 rounded-xl shadow-md border-2"
        style={{
          borderColor: COLOR_TEXT_DARK,
          backgroundColor: COLOR_SECONDARY_LIGHT,
        }}
      >
        <h4
          className="text-xl font-semibold mb-4"
          style={{ color: COLOR_TEXT_DARK }}
        >
          Current Enrollment List
        </h4>
        <div className="max-h-48 overflow-y-auto space-y-2">
          {students
            .filter((s) => s.course === selectedCourse)
            .map((student) => (
              <div
                key={student.id}
                className="p-2 rounded-lg"
                style={{
                  backgroundColor: COLOR_BACKGROUND,
                  color: COLOR_TEXT_DARK,
                }}
              >
                {student.name} ({student.id})
              </div>
            ))}
          {enrolledStudentsCount === 0 && (
            <p
              className="text-center text-sm italic"
              style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
            >
              No students enrolled yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const CourseView = ({
  students,
  courses,
  currentUser,
  setActiveView,
  setStudents,
  setCourses,
  showToast,
  handleBack,
}) => {
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const isTeacherOrAdmin =
    currentUser.role === "teacher" || currentUser.role === "admin";

  // Function to handle moving up one level in the course view hierarchy
  const navigateBackInView = () => {
    if (selectedCourse) {
      setSelectedCourse(null);
    } else if (selectedDepartment) {
      setSelectedDepartment(null);
    } else {
      handleBack(); // Use global back if at the top level of this view
    }
  };

  const handleCourseDeletion = (deptName, courseName) => {
    // Use a non-blocking UI element instead of window.confirm
    const isConfirmed = window.confirm(
      `Are you sure you want to delete the course: ${courseName} from ${deptName}? This action cannot be undone.`
    );

    if (isConfirmed) {
      setCourses((prevCourses) => {
        const updatedCourses = prevCourses.map((dept) => {
          if (dept.name === deptName) {
            return {
              ...dept,
              courses: dept.courses.filter((c) => c !== courseName),
            };
          }
          return dept;
        });

        // Also remove students associated with this course
        setStudents((prevStudents) =>
          prevStudents.filter((s) => s.course !== courseName)
        );

        showToast(`Course "${courseName}" deleted successfully.`, "warning");
        return updatedCourses.filter(
          (d) => d.courses.length > 0 || d.name !== deptName
        ); // Keep department if it has other courses
      });
      setSelectedCourse(null);
    }
  };

  const AdminAddCourse = ({ courses, setCourses, showToast }) => {
    const [newCourse, setNewCourse] = useState({
      dept: selectedDepartment || (courses.length > 0 ? courses[0].name : ""),
      name: "",
    });

    const handleAddCourse = (e) => {
      e.preventDefault();
      const { dept, name } = newCourse;
      const courseName = name.trim();

      if (!dept || !courseName) {
        showToast("Department and Course Name are required.", "error");
        return;
      }

      setCourses((prevCourses) => {
        const deptIndex = prevCourses.findIndex((d) => d.name === dept);
        if (deptIndex === -1) {
          showToast(`Department ${dept} not found.`, "error");
          return prevCourses;
        }

        if (prevCourses[deptIndex].courses.includes(courseName)) {
          showToast(
            `Course "${courseName}" already exists in ${dept}.`,
            "error"
          );
          return prevCourses;
        }

        // Add new course
        const updatedCourses = [...prevCourses];
        updatedCourses[deptIndex].courses.push(courseName);
        showToast(
          `Course "${courseName}" added to ${dept} successfully.`,
          "success"
        );
        return updatedCourses;
      });
      setNewCourse((prev) => ({ ...prev, name: "" }));
    };

    return (
      <div
        className="p-6 rounded-xl shadow-lg mt-6 border-2"
        style={{
          borderColor: COLOR_WARNING,
          backgroundColor: COLOR_SECONDARY_LIGHT,
        }}
      >
        <h3
          className="text-xl font-semibold mb-4"
          style={{ color: COLOR_TEXT_DARK }}
        >
          Add New Course
        </h3>
        <form onSubmit={handleAddCourse} className="flex flex-col space-y-3">
          <select
            name="dept"
            value={newCourse.dept}
            onChange={(e) =>
              setNewCourse((prev) => ({ ...prev, dept: e.target.value }))
            }
            required
            disabled={!!selectedDepartment} // Disable if already viewing a department
            className="p-2 rounded-lg border focus:ring-2"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: selectedDepartment
                ? "#E0E0E0"
                : COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          >
            <option value="" disabled>
              Select Department
            </option>
            {courses.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Course Name (e.g., Data Structures)"
            value={newCourse.name}
            onChange={(e) =>
              setNewCourse((prev) => ({ ...prev, name: e.target.value }))
            }
            required
            className="p-2 rounded-lg border focus:ring-2"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          />
          <button
            type="submit"
            className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
            style={{ backgroundColor: COLOR_WARNING, fontFamily: "inherit" }}
          >
            Add Course
          </button>
        </form>
      </div>
    );
  };

  return (
    <div
      className="p-6 rounded-xl shadow-lg h-full overflow-y-auto"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      {/* Back Button for internal view navigation */}
      {(selectedDepartment || selectedCourse) && (
        <button
          onClick={navigateBackInView}
          className="flex items-center space-x-2 text-sm font-semibold mb-4 p-2 rounded-lg hover:bg-gray-100"
          style={{ color: COLOR_PRIMARY }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span>Back</span>
        </button>
      )}

      {/* Breadcrumb Navigation */}
      <div
        className="mb-4 border-b pb-3"
        style={{ borderColor: COLOR_TEXT_DARK }}
      >
        <span
          className="cursor-pointer font-bold"
          style={{ color: COLOR_PRIMARY }}
          onClick={() => {
            setSelectedDepartment(null);
            setSelectedCourse(null);
          }}
        >
          Course Overview
        </span>
        {selectedDepartment && (
          <>
            <span className="mx-2" style={{ color: COLOR_TEXT_DARK }}>
              /
            </span>
            <span
              className="cursor-pointer font-bold"
              style={{ color: COLOR_PRIMARY }}
              onClick={() => setSelectedCourse(null)}
            >
              {selectedDepartment}
            </span>
          </>
        )}
        {selectedCourse && (
          <>
            <span className="mx-2" style={{ color: COLOR_TEXT_DARK }}>
              /
            </span>
            <span style={{ color: COLOR_TEXT_DARK }}>{selectedCourse}</span>
          </>
        )}
      </div>

      {/* View - 3: Course Details/Actions */}
      {selectedCourse ? (
        <CourseActionPanel
          students={students}
          selectedCourse={selectedCourse}
          currentUser={currentUser}
          setActiveView={setActiveView}
          showToast={showToast}
        />
      ) : /* View - 2: Course List in Department */
      selectedDepartment ? (
        <div className="space-y-4">
          <h2 className="text-3xl font-bold" style={{ color: COLOR_TEXT_DARK }}>
            Courses in {selectedDepartment}
          </h2>

          {/* Teacher: Add Course Option */}
          {isTeacherOrAdmin && (
            <AdminAddCourse
              courses={courses}
              setCourses={setCourses}
              showToast={showToast}
            />
          )}

          {courses
            .find((d) => d.name === selectedDepartment)
            ?.courses.map((courseName) => (
              <div key={courseName} className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedCourse(courseName)}
                  className="flex-grow text-left p-4 rounded-lg flex justify-between items-center shadow-md transition duration-200 hover:shadow-lg"
                  style={{
                    backgroundColor: COLOR_BACKGROUND,
                    color: COLOR_TEXT_DARK,
                    borderLeft: `5px solid ${COLOR_PRIMARY}`,
                  }}
                >
                  <span className="text-lg font-semibold">{courseName}</span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: COLOR_PRIMARY }}
                  >
                    View Details &gt;
                  </span>
                </button>

                {/* Course Delete Option (Teacher/Admin only) */}
                {isTeacherOrAdmin && (
                  <button
                    onClick={() =>
                      handleCourseDeletion(selectedDepartment, courseName)
                    }
                    className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
                    style={{
                      backgroundColor: COLOR_ERROR,
                      fontFamily: "inherit",
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
        </div>
      ) : (
        /* View - 1: Department List */
        <div className="space-y-4">
          <h2
            className="text-3xl font-bold mb-6"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Select Department
          </h2>
          {courses.map((dept) => (
            <button
              key={dept.name}
              onClick={() => setSelectedDepartment(dept.name)}
              className="w-full text-left p-6 rounded-xl flex justify-between items-center shadow-lg transition duration-200 hover:bg-gray-100"
              style={{
                backgroundColor: COLOR_SECONDARY_LIGHT,
                borderBottom: `5px solid ${COLOR_PRIMARY}`,
              }}
            >
              <span
                className="text-2xl font-extrabold"
                style={{ color: COLOR_TEXT_DARK }}
              >
                {dept.name}
              </span>
              <span
                className="text-md font-semibold"
                style={{ color: COLOR_PRIMARY }}
              >
                {dept.courses.length} Courses
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

const CalendarView = ({ setActiveView }) => {
  // Note: Implementing a full interactive calendar in a single file is complex.
  // This provides a stylish month view focusing on attendance days.
  const monthName = "October 2025";
  const daysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];
  const dummyDays = [
    null,
    null,
    null,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    { day: 21, status: "Recorded" },
    { day: 22, status: "Recorded" },
    { day: 23, status: "Recorded" },
    24,
    25,
    26,
    27,
    28,
    29,
    30,
    31,
    null,
  ];

  return (
    <div
      className="p-6 rounded-xl shadow-lg h-full"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <h2
        className="text-3xl font-bold text-center mb-6"
        style={{ color: COLOR_PRIMARY }}
      >
        {monthName}
      </h2>

      <div className="grid grid-cols-7 gap-1 text-center font-bold mb-2">
        {daysOfWeek.map((day, index) => (
          <div key={index} className="py-2" style={{ color: COLOR_TEXT_DARK }}>
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {dummyDays.map((item, index) => (
          <div
            key={index}
            className={`p-2 rounded-lg text-sm transition-all duration-150 ${
              item && "font-semibold"
            } ${item?.status === "Recorded" ? "text-white" : ""}`}
            style={{
              backgroundColor:
                item?.status === "Recorded"
                  ? COLOR_PRIMARY
                  : item
                  ? COLOR_BACKGROUND
                  : "transparent",
              color:
                item?.status === "Recorded"
                  ? "white"
                  : item
                  ? COLOR_TEXT_DARK
                  : COLOR_TEXT_DARK,
              opacity: item ? 1 : 0.9,
            }}
          >
            {item ? item.day || item : ""}
          </div>
        ))}
      </div>

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

const AboutView = ({ setActiveView }) => {
  return (
    <div
      className="p-6 rounded-xl shadow-lg h-full overflow-y-auto"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <h2
        className="text-3xl font-bold mb-6 border-b pb-4"
        style={{ color: COLOR_PRIMARY, borderColor: COLOR_TEXT_DARK }}
      >
        About This System
      </h2>
      <div className="space-y-4" style={{ color: COLOR_TEXT_DARK }}>
        <p className="text-lg">
          This platform offers a seamless and structured approach to managing
          student attendance records. Designed for educational institutions, it
          provides clear access separation for Administrators, Teachers, and
          Students, ensuring data integrity and role-specific functionality.
        </p>
        <p className="text-lg">
          Teachers can easily mark daily attendance using an intuitive
          interface, while administrators maintain oversight and manage faculty
          details. Students benefit from instant access to their personal
          attendance history and performance metrics, promoting accountability.
        </p>
        <p className="text-lg font-semibold">
          Key Features include role-based dashboards, simplified attendance
          marking, comprehensive reporting, and a calendar view for tracking
          class days. This system aims to streamline administrative tasks and
          improve communication regarding class participation.
        </p>
      </div>

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

// --- ADMIN MANAGEMENT SUB-COMPONENTS ---

const AdminAddStudent = ({ setStudents, showToast, courses }) => {
  // Flatten courses to a single list for the dropdown
  const allCourses = useMemo(
    () => courses.flatMap((dept) => dept.courses),
    [courses]
  );

  const [newStudent, setNewStudent] = useState({
    id: "",
    name: "",
    course: allCourses.length > 0 ? allCourses[0] : "",
  });

  useEffect(() => {
    if (allCourses.length > 0 && !newStudent.course) {
      setNewStudent((prev) => ({ ...prev, course: allCourses[0] }));
    }
  }, [allCourses]);

  const handleChange = (e) => {
    setNewStudent((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const { id, name, course } = newStudent;

    if (!id || !name || !course) {
      showToast("All fields are required to add a new student.", "error");
      return;
    }
    if (isNaN(parseInt(id))) {
      showToast("Student ID (Roll) must be a number.", "error");
      return;
    }

    setStudents((prevStudents) => {
      if (prevStudents.some((s) => s.id === id)) {
        showToast(`Student with ID ${id} already exists.`, "error");
        return prevStudents;
      }
      showToast(`Student ${name} (${id}) added successfully.`, "success");
      return [...prevStudents, { id, name, course }];
    });

    setNewStudent({
      id: "",
      name: "",
      course: allCourses.length > 0 ? allCourses[0] : "",
    });
  };

  return (
    <div
      className="p-6 rounded-xl shadow-lg mt-6 border-2"
      style={{
        borderColor: COLOR_PRIMARY,
        backgroundColor: COLOR_SECONDARY_LIGHT,
      }}
    >
      <h3
        className="text-xl font-semibold mb-4"
        style={{ color: COLOR_TEXT_DARK }}
      >
        Add New Student
      </h3>
      <form onSubmit={handleAddStudent} className="flex flex-col space-y-3">
        <input
          type="text"
          name="id"
          placeholder="Roll Number (e.g., 105)"
          value={newStudent.id}
          onChange={handleChange}
          required
          className="p-2 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            "--tw-ring-color": COLOR_PRIMARY,
            fontFamily: "inherit",
          }}
        />
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={newStudent.name}
          onChange={handleChange}
          required
          className="p-2 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            "--tw-ring-color": COLOR_PRIMARY,
            fontFamily: "inherit",
          }}
        />
        <select
          name="course"
          value={newStudent.course}
          onChange={handleChange}
          required
          className="p-2 rounded-lg border focus:ring-2"
          style={{
            borderColor: COLOR_TEXT_DARK,
            backgroundColor: COLOR_BACKGROUND,
            color: COLOR_TEXT_DARK,
            "--tw-ring-color": COLOR_PRIMARY,
            fontFamily: "inherit",
          }}
        >
          <option value="" disabled>
            Select Initial Course
          </option>
          {courses.map((dept) => (
            <optgroup key={dept.name} label={dept.name}>
              {dept.courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ))}
          {allCourses.length === 0 && (
            <option value="" disabled>
              No courses available
            </option>
          )}
        </select>
        <button
          type="submit"
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
          style={{ backgroundColor: COLOR_SUCCESS, fontFamily: "inherit" }}
        >
          Add Student
        </button>
      </form>
    </div>
  );
};

const AdminManagementView = ({
  setStudents,
  showToast,
  courses,
  setCourses,
  setActiveView,
}) => {
  const [facultyName, setFacultyName] = useState("");
  const handleAddFaculty = (e) => {
    e.preventDefault();
    if (facultyName.trim()) {
      // Mock adding a faculty member
      showToast(
        `Faculty member "${facultyName}" added successfully (Mock)`,
        "success"
      );
      setFacultyName("");
    }
  };

  // Admin only Course Management (Allows adding new Departments)
  const AdminAddCourseStructure = ({ courses, setCourses, showToast }) => {
    const [newDept, setNewDept] = useState("");

    const handleAddDept = (e) => {
      e.preventDefault();
      const deptName = newDept.trim().toUpperCase();
      if (deptName && !courses.some((d) => d.name === deptName)) {
        setCourses((prev) => [...prev, { name: deptName, courses: [] }]);
        showToast(`Department ${deptName} added.`, "success");
        setNewDept("");
      } else if (deptName) {
        showToast(`Department ${deptName} already exists.`, "error");
      }
    };

    return (
      <div
        className="p-6 rounded-xl shadow-lg mt-6 border-2"
        style={{
          borderColor: COLOR_WARNING,
          backgroundColor: COLOR_SECONDARY_LIGHT,
        }}
      >
        <h3
          className="text-xl font-semibold mb-4"
          style={{ color: COLOR_TEXT_DARK }}
        >
          Manage Departments
        </h3>
        <form onSubmit={handleAddDept} className="flex space-x-2">
          <input
            type="text"
            placeholder="New Department (e.g., PHI)"
            value={newDept}
            onChange={(e) => setNewDept(e.target.value)}
            required
            className="p-3 rounded-lg border focus:ring-2 flex-grow"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          />
          <button
            type="submit"
            className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
            style={{ backgroundColor: COLOR_WARNING, fontFamily: "inherit" }}
          >
            Add Dept
          </button>
        </form>
        <div className="mt-4">
          <p
            className="text-sm font-semibold"
            style={{ color: COLOR_TEXT_DARK }}
          >
            Current Departments: {courses.map((d) => d.name).join(", ")}
          </p>
          <p
            className="text-xs italic"
            style={{ color: COLOR_TEXT_DARK, opacity: 0.7 }}
          >
            Courses can be added via Admin Management or Course Overview.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h2
        className="text-3xl font-bold border-b pb-4"
        style={{ color: COLOR_TEXT_DARK, borderColor: COLOR_TEXT_DARK }}
      >
        Admin Management
      </h2>

      {/* Add Faculty Form (Mock) */}
      <div
        className="p-6 rounded-xl shadow-lg border-2"
        style={{
          borderColor: COLOR_PRIMARY,
          backgroundColor: COLOR_SECONDARY_LIGHT,
        }}
      >
        <h3
          className="text-xl font-semibold mb-4"
          style={{ color: COLOR_TEXT_DARK }}
        >
          Add Faculty/Teacher (Mock)
        </h3>
        <form onSubmit={handleAddFaculty} className="flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Enter Faculty Name"
            value={facultyName}
            onChange={(e) => setFacultyName(e.target.value)}
            required
            className="p-3 rounded-lg border focus:ring-2"
            style={{
              borderColor: COLOR_TEXT_DARK,
              backgroundColor: COLOR_BACKGROUND,
              color: COLOR_TEXT_DARK,
              "--tw-ring-color": COLOR_PRIMARY,
              fontFamily: "inherit",
            }}
          />
          <button
            type="submit"
            className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90"
            style={GRADIENT_BUTTON_STYLE} // Use Gradient
          >
            Add Faculty
          </button>
        </form>
      </div>

      {/* Admin Department Manager */}
      <AdminAddCourseStructure
        courses={courses}
        setCourses={setCourses}
        showToast={showToast}
      />

      {/* Admin Add Student */}
      <AdminAddStudent
        setStudents={setStudents}
        showToast={showToast}
        courses={courses}
      />

      {/* Back to Dashboard Button */}
      <div
        className="pt-6 border-t mt-6"
        style={{ borderColor: COLOR_BACKGROUND }}
      >
        <button
          onClick={() => setActiveView("dashboard")}
          className="p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center space-x-2"
          style={GRADIENT_BUTTON_STYLE} // Use Gradient
        >
          &lt; Back to Dashboard
        </button>
      </div>
    </div>
  );
};

// --- 4. MAIN APP COMPONENT ---

const AttendanceApp = () => {
  // --- STATE MANAGEMENT ---
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [history, setHistory] = useState(["dashboard"]); // Navigation stack
  const activeView = history[history.length - 1];

  // Data States (Now initialized empty)
  const [students, setStudents] = useState(initialStudents);
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance);
  const [courses, setCourses] = useState(initialCourses);

  // Toast/Notification State (MOVED UP)
  const [toast, setToast] = useState({ message: "", type: "", visible: false });

  // --- UTILITIES (MOVED UP) ---

  const showToast = useCallback((message, type = "info") => {
    setToast((prev) => ({ message, type, visible: true }));
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 3000);
  }, []); // showToast definition moved here to resolve ReferenceError

  // --- NAVIGATION LOGIC ---

  const setActiveView = useCallback(
    (newView) => {
      if (newView !== activeView) {
        setHistory((prev) => [...prev, newView]);
      }
    },
    [activeView]
  );

  const handleBack = useCallback(() => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    } else {
      // Fallback to dashboard if stack is almost empty
      setHistory(["dashboard"]);
    }
  }, [history]);

  // Custom setter for Admin/Teacher views to jump to the correct dashboard based on role
  const setActiveDashboard = () => {
    setActiveView(userRole === "student" ? "student_dashboard" : "dashboard");
  };

  // --- AUTH AND LOGOUT ---

  const handleLoginSuccess = useCallback(
    (user) => {
      setCurrentUser(user);
      setUserRole(user.role);
      setHistory([user.role === "student" ? "student_dashboard" : "dashboard"]); // Set initial view based on role
      showToast(`Logged in as ${user.name} (${user.role})`, "success");
    },
    [showToast]
  ); // Dependency updated

  const handleLogout = () => {
    setCurrentUser(null);
    setUserRole(null);
    setHistory(["dashboard"]);
    setMenuOpen(false);
    showToast("Logged out successfully.", "info");
  };

  // Font Loading
  useEffect(() => {
    // Inject ADLaM Display font for the entire application
    const style = document.createElement("style");
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=ADLaM+Display&display=swap');
      body, input, button, select, textarea {
        font-family: 'ADLaM Display', sans-serif;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const getTabs = (role) => {
    const baseTabs = [
      { id: "dashboard", label: "Dashboard" },
      { id: "course_view", label: "Course Overview" },
      { id: "view_attendance", label: "View All Attendance" },
      { id: "calendar", label: "Calendar" },
      { id: "about", label: "About" },
    ];

    if (role === "admin") {
      baseTabs.splice(1, 0, {
        id: "admin_management",
        label: "Admin Management",
      });
    }

    // Add Take Attendance tab for Teachers/Admins
    if (role === "teacher" || role === "admin") {
      baseTabs.splice(1, 0, {
        id: "take_attendance",
        label: "Take Attendance",
      });
    }

    // Student specific tabs
    if (role === "student") {
      return [
        { id: "student_dashboard", label: "My Dashboard" },
        { id: "my_attendance", label: "My Attendance" },
        { id: "course_view", label: "Course Overview" },
        { id: "calendar", label: "Calendar" },
        { id: "about", label: "About" },
      ];
    }
    return baseTabs;
  };

  const tabs = useMemo(() => getTabs(userRole), [userRole]);

  // --- RENDERING VIEWS ---

  const renderContent = () => {
    if (!userRole)
      return <LoginScreen handleLoginSuccess={handleLoginSuccess} />;

    // Views that exist for both roles but may have different content/access:
    switch (activeView) {
      case "my_attendance":
        return (
          <ViewAttendance
            studentId={currentUser.roll}
            students={students}
            attendanceRecords={attendanceRecords}
            setActiveView={setActiveDashboard}
          />
        );
      case "view_attendance":
        return (
          <ViewAttendance
            students={students}
            attendanceRecords={attendanceRecords}
            setActiveView={setActiveDashboard}
          />
        );
      case "course_view":
        return (
          <CourseView
            students={students}
            courses={courses}
            currentUser={currentUser}
            setActiveView={setActiveView}
            setStudents={setStudents}
            setCourses={setCourses}
            showToast={showToast}
            handleBack={handleBack}
          />
        );
      case "calendar":
        return <CalendarView setActiveView={setActiveDashboard} />;
      case "about":
        return <AboutView setActiveView={setActiveDashboard} />;
    }

    // Role-specific views
    if (userRole === "admin") {
      switch (activeView) {
        case "admin_management":
          return (
            <AdminManagementView
              setStudents={setStudents}
              showToast={showToast}
              courses={courses}
              setCourses={setCourses}
              setActiveView={setActiveDashboard}
            />
          );
        case "take_attendance":
          return (
            <MarkAttendance
              students={students}
              attendanceRecords={attendanceRecords}
              setAttendanceRecords={setAttendanceRecords}
              showToast={showToast}
              courses={courses}
              setStudents={setStudents}
              setActiveView={setActiveDashboard}
            />
          );
        case "dashboard":
        default: // Admin default is DashboardView (FIXED)
          return (
            <DashboardView
              currentUser={currentUser}
              students={students}
              attendanceRecords={attendanceRecords}
              setActiveView={setActiveDashboard}
            />
          );
      }
    }

    if (userRole === "teacher") {
      switch (activeView) {
        case "take_attendance":
          return (
            <MarkAttendance
              students={students}
              attendanceRecords={attendanceRecords}
              setAttendanceRecords={setAttendanceRecords}
              showToast={showToast}
              courses={courses}
              setStudents={setStudents}
              setActiveView={setActiveDashboard}
            />
          );
        case "dashboard":
        default:
          return (
            <DashboardView
              currentUser={currentUser}
              students={students}
              attendanceRecords={attendanceRecords}
              setActiveView={setActiveDashboard}
            />
          );
      }
    }

    if (userRole === "student") {
      switch (activeView) {
        case "student_dashboard":
        default:
          return (
            <StudentDashboard
              currentUser={currentUser}
              students={students}
              attendanceRecords={attendanceRecords}
              setActiveView={setActiveDashboard}
            />
          );
      }
    }

    // Should never reach here, fallback to Login
    return <LoginScreen handleLoginSuccess={handleLoginSuccess} />;
  };

  // --- UI COMPONENTS (Sidebar/Header/Toast) ---

  const [menuOpen, setMenuOpen] = useState(false);

  const Sidebar = () => (
    <div
      className={`fixed top-0 right-0 h-full w-64 shadow-xl z-30 transform transition-transform duration-300 ease-in-out p-6 ${
        menuOpen ? "translate-x-0" : "translate-x-full"
      }`}
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <button
        onClick={() => setMenuOpen(false)}
        className="text-3xl absolute top-4 left-4 font-bold"
        style={{ color: COLOR_TEXT_DARK }}
      >
        &times;
      </button>
      <div className="mt-12 space-y-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveView(tab.id);
              setMenuOpen(false);
            }}
            className={`w-full text-left p-3 rounded-lg font-semibold transition duration-200 ${
              activeView === tab.id ? "text-white" : "hover:opacity-80"
            }`}
            style={
              activeView === tab.id
                ? GRADIENT_BUTTON_STYLE
                : {
                    backgroundColor: COLOR_BACKGROUND,
                    color: COLOR_TEXT_DARK,
                    fontFamily: "inherit",
                  }
            } // Use Gradient for active tab
          >
            {tab.label}
          </button>
        ))}
      </div>
      <button
        onClick={handleLogout}
        className="mt-6 w-full p-3 rounded-lg font-bold text-white shadow-md transition duration-200 hover:opacity-90 flex items-center justify-center space-x-2"
        style={{ backgroundColor: COLOR_ERROR, fontFamily: "inherit" }}
      >
        {/* Added Logout Icon to Sidebar Button */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
        <span>Logout</span>
      </button>
    </div>
  );

  const NavHeader = () => (
    <header
      className="flex justify-between items-center p-4 shadow-lg sticky top-0 z-20"
      style={{ backgroundColor: COLOR_SECONDARY_LIGHT }}
    >
      <div className="flex items-center space-x-3">
        <img
          src={LOGO_URL}
          alt="Institute Logo"
          className="w-10 h-10 rounded-full"
          // Fallback for image loading failure
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://placehold.co/40x40/9CAFAA/F5F7FA?text=I";
          }}
        />
        <div className="flex flex-col">
          <h1
            className="text-xl font-extrabold sm:text-2xl"
            style={{ color: COLOR_PRIMARY, lineHeight: 1.1 }}
          >
            Class Attendance Management System
          </h1>
          <p
            className="text-xs sm:text-sm font-medium"
            style={{ color: COLOR_TEXT_DARK, lineHeight: 1.1 }}
          >
            Institute of Science and Technology
          </p>
        </div>
      </div>

      {userRole && (
        <div className="flex items-center space-x-4">
          <span
            className="text-sm font-semibold hidden sm:block"
            style={{ color: COLOR_TEXT_DARK }}
          >
            {currentUser?.name || currentUser?.email || "User"}
          </span>

          {/* Added direct Logout Icon to Nav Header */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg transition duration-150 hover:bg-opacity-80 hidden sm:block"
            title="Logout"
            style={{ backgroundColor: COLOR_ERROR }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg transition duration-150 hover:bg-opacity-80"
            style={{ backgroundColor: COLOR_PRIMARY }}
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16m-7 6h7"
              ></path>
            </svg>
          </button>
        </div>
      )}
    </header>
  );

  const ToastNotification = () => (
    <div
      className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl transition-opacity duration-300 ${
        toast.visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      style={{
        backgroundColor:
          toast.type === "success"
            ? COLOR_SUCCESS
            : toast.type === "error"
            ? COLOR_ERROR
            : COLOR_PRIMARY,
        color: "white",
      }}
    >
      <p className="font-semibold">{toast.message}</p>
    </div>
  );

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: COLOR_BACKGROUND,
        fontFamily: "ADLaM Display, sans-serif",
      }}
    >
      <NavHeader />
      <ToastNotification />

      <main className="max-w-6xl mx-auto p-4 sm:p-8">
        {/* Global Back Icon (Hidden on Dashboard/Login) */}
        {userRole &&
          activeView !== "dashboard" &&
          activeView !== "student_dashboard" && (
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 text-md font-bold mb-4 p-2 rounded-lg hover:bg-gray-200 transition duration-150"
              style={{ color: COLOR_PRIMARY }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span>Back</span>
            </button>
          )}

        {renderContent()}
      </main>

      {userRole && <Sidebar />}

      {/* Overlay for sidebar */}
      {userRole && menuOpen && (
        <div
          className="fixed inset-0 bg-black opacity-30 z-20"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default AttendanceApp;
