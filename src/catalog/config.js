import { DEFAULT_TEACHER_ROLE, DEFAULT_USER_PASSWORD } from '../api/dto'

export const USER_ROLE_OPTIONS = [
  { value: 'TEACHER', label: 'Преподаватель' },
  { value: 'ADMIN', label: 'Администратор' },
]

export const CATEGORY_CONFIG = {
  groups: {
    title: 'Группы',
    singularTitle: 'группу',
    description: 'Учебные группы и численность студентов.',
    icon: 'groups',
    columns: [
      { key: 'name', label: 'Название' },
      { key: 'courseYear', label: 'Курс' },
      { key: 'studentCount', label: 'Студентов' },
    ],
    fields: [
      { key: 'name', label: 'Название группы', placeholder: 'Например, ИС-201' },
      { key: 'courseYear', label: 'Курс', type: 'number', min: 1, placeholder: '1' },
      { key: 'studentCount', label: 'Количество студентов', type: 'number', min: 1, placeholder: '20' },
    ],
    buildDraft: () => ({ name: '', courseYear: '', studentCount: '' }),
  },
  teachers: {
    title: 'Пользователи',
    singularTitle: 'пользователя',
    description: 'Преподаватели и администраторы с контактами и логинами.',
    icon: 'school',
    columns: [
      { key: 'firstName', label: 'Имя' },
      { key: 'lastName', label: 'Фамилия' },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Роль', options: USER_ROLE_OPTIONS },
      { key: 'phone', label: 'Телефон' },
    ],
    fields: [
      { key: 'firstName', label: 'Имя', placeholder: 'Иван' },
      { key: 'lastName', label: 'Фамилия', placeholder: 'Иванов' },
      { key: 'email', label: 'Email', type: 'email', placeholder: 'mail@example.com' },
      { key: 'role', label: 'Роль', type: 'select', options: USER_ROLE_OPTIONS, placeholder: 'Выберите роль' },
      { key: 'phone', label: 'Телефон', placeholder: '+7...' },
      { key: 'password', label: 'Пароль', placeholder: DEFAULT_USER_PASSWORD },
    ],
    buildDraft: () => ({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: '',
    }),
  },
  rooms: {
    title: 'Аудитории',
    singularTitle: 'аудиторию',
    description: 'Помещения, корпуса и вместимость.',
    icon: 'meeting_room',
    columns: [
      { key: 'roomNumber', label: 'Аудитория' },
      { key: 'building', label: 'Корпус' },
      { key: 'capacity', label: 'Вместимость' },
    ],
    fields: [
      { key: 'roomNumber', label: 'Номер аудитории', placeholder: '101' },
      { key: 'building', label: 'Корпус', placeholder: 'Главный' },
      { key: 'capacity', label: 'Вместимость', type: 'number', min: 1, placeholder: '30' },
    ],
    buildDraft: () => ({ roomNumber: '', building: '', capacity: '' }),
  },
  disciplines: {
    title: 'Дисциплины',
    singularTitle: 'дисциплину',
    description: 'Предметы, коды и факультеты.',
    icon: 'menu_book',
    columns: [
      { key: 'name', label: 'Название' },
      { key: 'code', label: 'Код' },
      { key: 'faculty', label: 'Факультет' },
      { key: 'description', label: 'Описание' },
    ],
    fields: [
      { key: 'name', label: 'Название дисциплины', placeholder: 'Математический анализ' },
      { key: 'code', label: 'Код', placeholder: 'MATH-101' },
      { key: 'faculty', label: 'Факультет', placeholder: 'ФИТ' },
      { key: 'description', label: 'Описание', placeholder: 'Базовый курс' },
    ],
    buildDraft: () => ({ name: '', code: '', faculty: '', description: '' }),
  },
}

export function getCategoryConfig(category) {
  return CATEGORY_CONFIG[category] || null
}

export function getCategoryItems(category, datasets) {
  if (category === 'groups') {
    return datasets.groups || []
  }

  if (category === 'teachers') {
    return datasets.users || datasets.teachers || []
  }

  if (category === 'rooms') {
    return datasets.rooms || []
  }

  if (category === 'disciplines') {
    return datasets.disciplines || []
  }

  return []
}
