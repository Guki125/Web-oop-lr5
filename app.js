// Початкові дані
let students = JSON.parse(localStorage.getItem('students')) || [
    { id: 1, name: "Іван Петренко", grade: 85 },
    { id: 2, name: "Марія Коваленко", grade: 92 },
    { id: 3, name: "Олексій Сидоренко", grade: 78 },
    { id: 4, name: "Наталія Шевченко", grade: 65 },
    { id: 5, name: "Андрій Бондаренко", grade: 88 }
];

// Змінні для графіків
let gradesChart = null;
let levelsChart = null;

// DOM елементи
const studentForm = document.getElementById('student-form');
const studentsTbody = document.getElementById('students-tbody');
const searchInput = document.getElementById('search');
const highGradesCheckbox = document.getElementById('high-grades');
const sortOption = document.getElementById('sort-option');
const currentDateElement = document.getElementById('current-date');
const deadlineInput = document.getElementById('deadline');
const daysLeftElement = document.getElementById('days-left');
const dateFormatSelect = document.getElementById('date-format');
const chartColorInput = document.getElementById('chart-color');
const themeToggle = document.getElementById('theme-toggle');

// Ініціалізація
document.addEventListener('DOMContentLoaded', function () {
    initializeApp();
});

function initializeApp() {
    // Відображення поточної дати
    updateCurrentDate();

    // Відображення списку студентів
    renderStudents();

    // Створення графіків
    createCharts();

    // Налаштування теми
    setupTheme();

    // Додавання обробників подій
    setupEventListeners();
}

function setupEventListeners() {
    // Додавання нового студента
    studentForm.addEventListener('submit', function (e) {
        e.preventDefault();
        addStudent();
    });

    // Пошук студентів
    searchInput.addEventListener('input', function () {
        renderStudents();
    });

    // Фільтр за високими оцінками
    highGradesCheckbox.addEventListener('change', function () {
        renderStudents();
    });

    // Сортування
    sortOption.addEventListener('change', function () {
        renderStudents();
    });

    // Відлік до дедлайну
    deadlineInput.addEventListener('change', function () {
        updateDaysLeft();
    });

    // Зміна формату дати
    dateFormatSelect.addEventListener('change', function () {
        updateCurrentDate();
        updateDaysLeft();
    });

    // Зміна кольору графіка
    chartColorInput.addEventListener('change', function () {
        updateChartColors();
    });

    // Перемикач теми
    themeToggle.addEventListener('change', function () {
        toggleTheme();
    });
}

function setupTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.checked = true;
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function updateCurrentDate() {
    const format = dateFormatSelect.value;
    const now = dayjs();
    currentDateElement.textContent = `Поточна дата: ${now.format(format)}`;
}

function updateDaysLeft() {
    const deadline = dayjs(deadlineInput.value);
    if (deadline.isValid()) {
        const now = dayjs();
        const daysLeft = deadline.diff(now, 'day');
        daysLeftElement.textContent = `Днів залишилось: ${daysLeft}`;
    } else {
        daysLeftElement.textContent = '';
    }
}

function addStudent() {
    const nameInput = document.getElementById('name');
    const gradeInput = document.getElementById('grade');

    const name = nameInput.value.trim();
    const grade = parseInt(gradeInput.value);

    if (name && !isNaN(grade) && grade >= 0 && grade <= 100) {
        const newStudent = {
            id: Date.now(), // Простий спосіб отримати унікальний ID
            name: name,
            grade: grade
        };

        students.push(newStudent);
        saveStudents();
        renderStudents();
        updateCharts();

        // Очищення форми
        nameInput.value = '';
        gradeInput.value = '';
        nameInput.focus();
    }
}

function deleteStudent(id) {
    students = students.filter(student => student.id !== id);
    saveStudents();
    renderStudents();
    updateCharts();
}

function editStudent(id, field, value) {
    const student = students.find(s => s.id === id);
    if (student) {
        student[field] = field === 'grade' ? parseInt(value) : value;
        saveStudents();
        renderStudents();
        updateCharts();
    }
}

function saveStudents() {
    localStorage.setItem('students', JSON.stringify(students));
}

function renderStudents() {
    // Фільтрація та сортування даних
    let filteredStudents = [...students];

    // Пошук за іменем
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredStudents = _.filter(filteredStudents, student =>
            student.name.toLowerCase().includes(searchTerm)
        );
    }

    // Фільтр за високими оцінками
    if (highGradesCheckbox.checked) {
        filteredStudents = _.filter(filteredStudents, student => student.grade > 80);
    }

    // Сортування
    const sortValue = sortOption.value;
    switch (sortValue) {
        case 'name-asc':
            filteredStudents = _.orderBy(filteredStudents, ['name'], ['asc']);
            break;
        case 'name-desc':
            filteredStudents = _.orderBy(filteredStudents, ['name'], ['desc']);
            break;
        case 'grade-asc':
            filteredStudents = _.orderBy(filteredStudents, ['grade'], ['asc']);
            break;
        case 'grade-desc':
            filteredStudents = _.orderBy(filteredStudents, ['grade'], ['desc']);
            break;
    }

    // Відображення у таблиці
    studentsTbody.innerHTML = '';

    filteredStudents.forEach(student => {
        const row = document.createElement('tr');

        // Ім'я студента з можливістю редагування
        const nameCell = document.createElement('td');
        nameCell.textContent = student.name;
        nameCell.addEventListener('dblclick', function () {
            makeCellEditable(this, student.id, 'name');
        });

        // Оцінка з можливістю редагування
        const gradeCell = document.createElement('td');
        gradeCell.textContent = student.grade;
        gradeCell.addEventListener('dblclick', function () {
            makeCellEditable(this, student.id, 'grade');
        });

        // Кнопка видалення
        const actionsCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Видалити';
        deleteButton.classList.add('delete-btn');
        deleteButton.addEventListener('click', function () {
            deleteStudent(student.id);
        });

        actionsCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(gradeCell);
        row.appendChild(actionsCell);

        studentsTbody.appendChild(row);
    });
}

function makeCellEditable(cell, studentId, field) {
    const currentValue = cell.textContent;

    const input = document.createElement('input');
    input.type = field === 'grade' ? 'number' : 'text';
    input.value = currentValue;
    input.min = field === 'grade' ? '0' : null;
    input.max = field === 'grade' ? '100' : null;

    cell.textContent = '';
    cell.appendChild(input);
    input.focus();

    function saveEdit() {
        const newValue = input.value.trim();
        if (newValue && newValue !== currentValue) {
            editStudent(studentId, field, newValue);
        } else {
            cell.textContent = currentValue;
        }
    }

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            saveEdit();
        } else if (e.key === 'Escape') {
            cell.textContent = currentValue;
        }
    });
}

function createCharts() {
    const gradesCtx = document.getElementById('grades-chart').getContext('2d');
    const levelsCtx = document.getElementById('levels-chart').getContext('2d');

    // Дані для графіків
    const chartData = prepareChartData();

    // Графік оцінок студентів
    gradesChart = new Chart(gradesCtx, {
        type: 'bar',
        data: {
            labels: chartData.names,
            datasets: [{
                label: 'Оцінки студентів',
                data: chartData.grades,
                backgroundColor: chartColorInput.value,
                borderColor: '#2e7d32',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });

    // Графік рівнів оцінок
    levelsChart = new Chart(levelsCtx, {
        type: 'pie',
        data: {
            labels: chartData.levelLabels,
            datasets: [{
                label: 'Кількість студентів',
                data: chartData.levelCounts,
                backgroundColor: [
                    '#ff5252', // Червоний для низьких оцінок
                    '#ffb74d', // Помаранчевий для середніх оцінок
                    '#66bb6a'  // Зелений для високих оцінок
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true
        }
    });
}

function prepareChartData() {
    const names = students.map(student => student.name);
    const grades = students.map(student => student.grade);

    // Розподіл за рівнями оцінок
    const lowGrades = students.filter(s => s.grade < 70).length;
    const mediumGrades = students.filter(s => s.grade >= 70 && s.grade < 85).length;
    const highGrades = students.filter(s => s.grade >= 85).length;

    return {
        names: names,
        grades: grades,
        levelLabels: ['Низькі (<70)', 'Середні (70-84)', 'Високі (85+)'],
        levelCounts: [lowGrades, mediumGrades, highGrades]
    };
}

function updateCharts() {
    const chartData = prepareChartData();

    // Оновлення графіка оцінок
    gradesChart.data.labels = chartData.names;
    gradesChart.data.datasets[0].data = chartData.grades;
    gradesChart.update();

    // Оновлення графіка рівнів
    levelsChart.data.datasets[0].data = chartData.levelCounts;
    levelsChart.update();
}

function updateChartColors() {
    gradesChart.data.datasets[0].backgroundColor = chartColorInput.value;
    gradesChart.update();
}