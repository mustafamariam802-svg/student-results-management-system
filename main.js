
// ==========================================
// 1. Student Class & Encapsulation
// ==========================================

class Student {
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        if (!name || name.trim() === "") {
            throw new Error("من فضلك أدخلي اسم الطالب.");
        }

        this.name = name.trim();

        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    #validate(value, fieldName) {
        if (value === "" || value === null || value === undefined) {
            throw new Error(`من فضلك أدخلي ${fieldName}.`);
        }

        const number = Number(value);

        if (!Number.isFinite(number) || number < 0 || number > 100) {
            throw new Error(`${fieldName} يجب أن تكون بين 0 و100.`);
        }

        return number;
    }

    set grade1(value) {
        this.#grade1 = this.#validate(value, "درجة المادة الأولى");
    }

    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validate(value, "درجة المادة الثانية");
    }

    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validate(value, "درجة المادة الثالثة");
    }

    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        this.#attendance = this.#validate(value, "نسبة الحضور");
    }

    get attendance() {
        return this.#attendance;
    }

    get average() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}


// ==========================================
// 2. Students Array & Mercy Tracking
// ==========================================

const studentsList = [];

// لتسجيل الطلاب الذين حصلوا على درجات الرأفة
const mercyStudents = new Set();


// ==========================================
// 3. DOM Elements
// ==========================================

const studentForm = document.getElementById("studentForm");

const studentName = document.getElementById("studentName");
const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");
const attendance = document.getElementById("attendance");

const errorBox = document.getElementById("errorBox");
const errorMessage = document.getElementById("errorMessage");

const successBox = document.getElementById("successBox");
const successMessage = document.getElementById("successMessage");

const studentsTableBody = document.getElementById("studentsTableBody");

const totalStudents = document.getElementById("totalStudents");
const successfulStudents = document.getElementById("successfulStudents");
const failedStudents = document.getElementById("failedStudents");

const overallAverage = document.getElementById("overallAverage");
const overallAttendance = document.getElementById("overallAttendance");
const studentsCount = document.getElementById("studentsCount");

const runCommitteeBtn = document.getElementById("runCommitteeBtn");
const reportBox = document.getElementById("reportBox");


// ==========================================
// 4. Helper Functions
// ==========================================

function formatNumber(number) {
    return Number(number).toFixed(2);
}

function clearMessages() {
    errorBox.classList.add("d-none");
    successBox.classList.add("d-none");
}

function showError(message) {
    clearMessages();

    errorMessage.textContent = message;
    errorBox.classList.remove("d-none");
}

function showSuccess(message) {
    clearMessages();

    successMessage.textContent = message;
    successBox.classList.remove("d-none");
}

// حماية أسماء الطلاب عند عرضها داخل HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// المتوسط النهائي بعد إضافة الرأفة إن وجدت
function getFinalAverage(student) {
    return mercyStudents.has(student)
        ? student.average + 5
        : student.average;
}


// ==========================================
// 5. Update Dashboard Statistics
// ==========================================

function updateStats() {

    const total = studentsList.length;

    totalStudents.textContent = total;
    studentsCount.textContent = `${total} طالب`;

    if (total === 0) {
        successfulStudents.textContent = 0;
        failedStudents.textContent = 0;
        overallAverage.textContent = "—";
        overallAttendance.textContent = "—";
        return;
    }

    const successful = studentsList.filter(student =>
        getFinalAverage(student) >= 50
    ).length;

    const failed = total - successful;

    const totalAverage = studentsList.reduce(
        (sum, student) => sum + getFinalAverage(student),
        0
    );

    const totalAttendance = studentsList.reduce(
        (sum, student) => sum + student.attendance,
        0
    );

    successfulStudents.textContent = successful;
    failedStudents.textContent = failed;

    // المتوسط العام لجميع الطلاب بعد الرأفة
    overallAverage.textContent =
        formatNumber(totalAverage / total);

    overallAttendance.textContent =
        formatNumber(totalAttendance / total) + "%";
}


// ==========================================
// 6. Display Students in Table
// ==========================================

function renderStudents() {

    if (studentsList.length === 0) {
        studentsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <p>لا يوجد طلاب حتى الآن</p>
                    <span>ابدئي بإضافة أول طالب إلى النظام</span>
                </td>
            </tr>
        `;

        updateStats();
        return;
    }

    studentsTableBody.innerHTML = studentsList.map(
        (student, index) => {

            const finalAverage = getFinalAverage(student);

            const isSuccessful = finalAverage >= 50;

            const status = isSuccessful
                ? `<span class="status-badge status-success">ناجح</span>`
                : `<span class="status-badge status-fail">راسب</span>`;

            return `
                <tr>
                    <td>
                        <span class="student-number">${index + 1}</span>
                    </td>

                    <td class="student-name">
                        ${escapeHTML(student.name)}
                    </td>

                    <td>${formatNumber(student.grade1)}</td>

                    <td>${formatNumber(student.grade2)}</td>

                    <td>${formatNumber(student.grade3)}</td>

                    <td>${formatNumber(student.attendance)}%</td>

                    <td class="average-value">
                        ${formatNumber(finalAverage)}
                        ${mercyStudents.has(student)
                            ? '<small title="تمت إضافة الرأفة"> ★</small>'
                            : ''}
                    </td>

                    <td>${status}</td>
                </tr>
            `;
        }
    ).join("");

    updateStats();
}


// ==========================================
// 7. Add New Student - Try & Catch
// ==========================================

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    clearMessages();

    try {

        // Create new student object
        const student = new Student(
            studentName.value,
            grade1.value,
            grade2.value,
            grade3.value,
            attendance.value
        );

        // Add student to array
        studentsList.push(student);

        // Display updated students
        renderStudents();

        // Clear form inputs
        studentForm.reset();

        // Show success message
        showSuccess(`تمت إضافة الطالب ${student.name} بنجاح.`);

    } catch (error) {

        // Display error message on the screen
        showError(error.message);
    }
});


// ==========================================
// 8. Reset Form
// ==========================================

studentForm.addEventListener("reset", function() {
    clearMessages();
});


// ==========================================
// 9. Mercy Committee
// Filter + Map + Reduce
// ==========================================

runCommitteeBtn.addEventListener("click", function() {

    clearMessages();

    if (studentsList.length === 0) {
        showError("لا يوجد طلاب لتفعيل لجنة الرأفة.");
        return;
    }

    // FILTER:
    // Get students whose average is between 40 and 49
    const strugglingStudents = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    );

    // MAP:
    // Create a new result for each struggling student after adding 5 mercy points
    const adjustedStudents = strugglingStudents.map(student => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: student.average + 5
    }));

    // Remember which students received mercy so the table and dashboard update too
    strugglingStudents.forEach(student => {
        mercyStudents.add(student);
    });

    // REDUCE:
    // Calculate the sum of adjusted averages
    const totalAfterMercy = adjustedStudents.reduce(
        (sum, student) => sum + student.newAverage,
        0
    );

    // Prevent division by zero
    const generalAverage = adjustedStudents.length > 0
        ? totalAfterMercy / adjustedStudents.length
        : 0;

    // Update table and dashboard after mercy
    renderStudents();

    // Create students report using Template Literals
    const studentsReport = adjustedStudents.length > 0
        ? adjustedStudents.map((student, index) => `
            <div class="report-student">
                <div>
                    <strong>
                        ${index + 1}. ${escapeHTML(student.name)}
                    </strong>
                    <span>
                        قبل الرأفة: ${formatNumber(student.oldAverage)}
                    </span>
                </div>

                <b>
                    ${formatNumber(student.newAverage)}
                    <small>بعد الرأفة</small>
                </b>
            </div>
        `).join("")
        : `
            <div class="report-empty">
                <i class="bi bi-check-circle-fill"></i>
                <h4>لا يوجد طلاب متعثرون</h4>
                <p>لم يتم العثور على طلاب متوسط درجاتهم بين 40 و49.</p>
            </div>
        `;

    // Display final report
    reportBox.innerHTML = `
        <div class="report-summary">

            <div class="report-metric">
                <span>عدد الطلاب المتعثرين</span>
                <strong>${adjustedStudents.length}</strong>
            </div>

            <div class="report-metric">
                <span>درجات الرأفة المضافة</span>
                <strong>+5</strong>
            </div>

            <div class="report-metric">
                <span>المتوسط بعد الرأفة</span>
                <strong>
                    ${adjustedStudents.length > 0
                        ? formatNumber(generalAverage)
                        : "—"}
                </strong>
            </div>

        </div>

        <h5 class="fw-bold mb-3" style="font-size:13px;">
            تفاصيل الطلاب المتعثرين
        </h5>

        <div class="report-student-list">
            ${studentsReport}
        </div>

        <p class="report-note">
            <i class="bi bi-info-circle"></i>
            تم حساب متوسط التقرير للطلاب المتعثرين فقط بعد إضافة درجات الرأفة.
        </p>
    `;

    showSuccess("تم تفعيل لجنة الرأفة وتحديث النتائج بنجاح.");

    // Scroll smoothly to final report
    reportBox.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});


// ==========================================
// 10. Initial Display
// ==========================================

renderStudents();
