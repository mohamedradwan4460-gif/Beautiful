/**
 * نظام إدارة النتائج - Results Management System
 * التكليف العملي النهائي - جافا سكريبت
 */

// ==================== Class Student with Encapsulation ====================
class Student {
    // Private fields
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        this.name = name;           // uses setter
        this.grade1 = grade1;       // uses setter
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // ========== Getters ==========
    get name() {
        return this.#name;
    }

    get grade1() {
        return this.#grade1;
    }

    get grade2() {
        return this.#grade2;
    }

    get grade3() {
        return this.#grade3;
    }

    get attendance() {
        return this.#attendance;
    }

    // ========== Setters with Validation (Security Guard) ==========
    set name(value) {
        if (value === null || value === undefined || String(value).trim() === '') {
            throw new Error('اسم الطالب مطلوب ولا يمكن أن يكون فارغاً');
        }
        this.#name = String(value).trim();
    }

    set grade1(value) {
        this.#validateGrade(value, 'درجة المادة الأولى');
        this.#grade1 = Number(value);
    }

    set grade2(value) {
        this.#validateGrade(value, 'درجة المادة الثانية');
        this.#grade2 = Number(value);
    }

    set grade3(value) {
        this.#validateGrade(value, 'درجة المادة الثالثة');
        this.#grade3 = Number(value);
    }

    set attendance(value) {
        this.#validateGrade(value, 'نسبة الحضور');
        this.#attendance = Number(value);
    }

    // Private helper method for grade validation
    #validateGrade(value, fieldName) {
        if (value === null || value === undefined || value === '') {
            throw new Error(`${fieldName} مطلوبة ولا يمكن تركها فارغة`);
        }
        const num = Number(value);
        if (isNaN(num)) {
            throw new Error(`${fieldName} يجب أن تكون رقماً صحيحاً`);
        }
        if (num < 0 || num > 100) {
            throw new Error(`${fieldName} يجب أن تكون بين 0 و 100`);
        }
    }

    // Calculate average of the three grades
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// ==================== Application Logic ====================

// Students storage array
const studentsList = [];

// DOM Elements
const studentNameInput = document.getElementById('studentName');
const grade1Input = document.getElementById('grade1');
const grade2Input = document.getElementById('grade2');
const grade3Input = document.getElementById('grade3');
const attendanceInput = document.getElementById('attendance');
const addStudentBtn = document.getElementById('addStudentBtn');
const mercyCommitteeBtn = document.getElementById('mercyCommitteeBtn');
const errorBox = document.getElementById('errorBox');
const studentsListDisplay = document.getElementById('studentsListDisplay');
const reportBox = document.getElementById('reportBox');

// ==================== Helper Functions ====================

/**
 * Show error message in the error box
 */
function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove('d-none');
}

/**
 * Hide error message
 */
function hideError() {
    errorBox.textContent = '';
    errorBox.classList.add('d-none');
}

/**
 * Clear all input fields
 */
function clearInputs() {
    studentNameInput.value = '';
    grade1Input.value = '';
    grade2Input.value = '';
    grade3Input.value = '';
    attendanceInput.value = '';
    studentNameInput.focus();
}

/**
 * Update the students list display on the screen
 */
function updateStudentsListDisplay() {
    if (studentsList.length === 0) {
        studentsListDisplay.innerHTML = '<li class="list-group-item text-muted">لا يوجد طلاب بعد...</li>';
        return;
    }

    studentsListDisplay.innerHTML = studentsList.map((student, index) => {
        const avg = student.getAverage().toFixed(2);
        return `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <span>
                    <strong>${index + 1}. ${student.name}</strong>
                    <small class="text-muted d-block">
                        الدرجات: ${student.grade1} | ${student.grade2} | ${student.grade3} 
                        | الحضور: ${student.attendance}%
                    </small>
                </span>
                <span class="badge bg-primary rounded-pill">متوسط: ${avg}</span>
            </li>
        `;
    }).join('');
}

// ==================== Event: Add Student ====================
addStudentBtn.addEventListener('click', () => {
    hideError();

    try {
        // Get values from inputs
        const name = studentNameInput.value;
        const g1 = grade1Input.value;
        const g2 = grade2Input.value;
        const g3 = grade3Input.value;
        const att = attendanceInput.value;

        // Create new Student object (validation happens inside setters)
        const student = new Student(name, g1, g2, g3, att);

        // Push to the list
        studentsList.push(student);

        // Update display
        updateStudentsListDisplay();

        // Clear inputs
        clearInputs();

    } catch (error) {
        // Catch validation errors and show them on screen
        showError(error.message);
    }
});

// ==================== Event: Mercy Committee ====================
mercyCommitteeBtn.addEventListener('click', () => {
    hideError();

    if (studentsList.length === 0) {
        reportBox.innerHTML = '<p class="text-warning">لا يوجد طلاب في القائمة لتفعيل لجنة الرأفة.</p>';
        return;
    }

    // 1. Filter: students whose average is between 40 and 49 (inclusive)
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // 2. Map: add 5 grades of mercy to their average
    const studentsAfterMercy = strugglingStudents.map(student => {
        const originalAvg = student.getAverage();
        const newAvg = originalAvg + 5;
        return {
            name: student.name,
            originalAvg: originalAvg,
            newAvg: newAvg
        };
    });

    // 3. Reduce: calculate the general average after mercy
    //    (with protection against division by zero)
    let generalAverageAfterMercy = 0;
    if (studentsAfterMercy.length > 0) {
        const sumOfNewAverages = studentsAfterMercy.reduce((acc, s) => acc + s.newAvg, 0);
        generalAverageAfterMercy = sumOfNewAverages / studentsAfterMercy.length;
    }

    // 4. Display the final report using Template Literals
    if (studentsAfterMercy.length === 0) {
        reportBox.innerHTML = `
            <div class="alert alert-info mb-0">
                <strong>نتيجة لجنة الرأفة:</strong><br>
                لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49).
            </div>
        `;
    } else {
        const namesList = studentsAfterMercy
            .map(s => `<li><strong>${s.name}</strong> — المتوسط الأصلي: ${s.originalAvg.toFixed(2)} ← بعد الرأفة: <span class="text-success fw-bold">${s.newAvg.toFixed(2)}</span></li>`)
            .join('');

        reportBox.innerHTML = `
            <div class="alert alert-success">
                <h6 class="alert-heading">تقرير لجنة الرأفة</h6>
                <hr>
                <p class="mb-2">
                    <strong>عدد الطلاب المتعثرين:</strong> ${studentsAfterMercy.length}
                </p>
                <p class="mb-2"><strong>أسماء الطلاب ومتوسطاتهم:</strong></p>
                <ul class="mb-3">
                    ${namesList}
                </ul>
                <p class="mb-0">
                    <strong>المتوسط العام بعد الرأفة:</strong> 
                    <span class="fs-5 text-primary fw-bold">${generalAverageAfterMercy.toFixed(2)}</span>
                </p>
            </div>
        `;
    }
});
