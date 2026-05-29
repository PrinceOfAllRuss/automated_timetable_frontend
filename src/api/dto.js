export const USER_ROLES = ['ADMIN', 'TEACHER']

export const LESSON_RULE_TYPES = ['WEEKLY', 'BIWEEKLY_EVEN', 'BIWEEKLY_ODD']

export const DEFAULT_TEACHER_ROLE = 'TEACHER'

export const DEFAULT_USER_PASSWORD = '1234'

/**
 * @typedef {Object} AuthLoginRequestDto
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} AuthRefreshRequestDto
 * @property {string} refreshToken
 */

/**
 * @typedef {Object} AuthResponseDto
 * @property {string} accessToken
 * @property {string} refreshToken
 * @property {string} tokenType
 * @property {'ADMIN' | 'TEACHER'} [role]
 */

/**
 * @typedef {Object} UserRequestDto
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} password
 * @property {'ADMIN' | 'TEACHER'} role
 * @property {string} phone
 */

/**
 * @typedef {Object} UserResponseDto
 * @property {number} id
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {'ADMIN' | 'TEACHER'} role
 * @property {string} phone
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} GroupRequestDto
 * @property {string} name
 * @property {number} courseYear
 * @property {number} studentCount
 */

/**
 * @typedef {Object} GroupResponseDto
 * @property {number} id
 * @property {string} name
 * @property {number} courseYear
 * @property {number} studentCount
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} SubjectRequestDto
 * @property {string} name
 * @property {string} code
 * @property {string} faculty
 * @property {string} description
 */

/**
 * @typedef {Object} SubjectResponseDto
 * @property {number} id
 * @property {string} name
 * @property {string} code
 * @property {string} faculty
 * @property {string} description
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} RoomRequestDto
 * @property {string} roomNumber
 * @property {string} building
 * @property {number} capacity
 */

/**
 * @typedef {Object} RoomResponseDto
 * @property {number} id
 * @property {string} roomNumber
 * @property {string} building
 * @property {number} capacity
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} DayCommentRequestDto
 * @property {string} date
 * @property {number} userId
 * @property {string} commentText
 */

/**
 * @typedef {Object} DayCommentResponseDto
 * @property {number} id
 * @property {string} date
 * @property {{ id: number, firstName?: string, lastName?: string, email?: string }} user
 * @property {string} commentText
 * @property {boolean} isDeleted
 * @property {string} [createdAt]
 */

/**
 * @typedef {Object} LessonRequestDto
 * @property {string} startAt
 * @property {string} endAt
 * @property {number[]} roomIds
 * @property {number} subjectId
 * @property {number} teacherId
 * @property {'WEEKLY' | 'BIWEEKLY_EVEN' | 'BIWEEKLY_ODD'} ruleType
 * @property {boolean} isOverride
 * @property {boolean} isCancelled
 * @property {number[]} groupIds
 */

/**
 * @typedef {Object} LessonResponseDto
 * @property {number} id
 * @property {string} startAt
 * @property {string} endAt
 * @property {'WEEKLY' | 'BIWEEKLY_EVEN' | 'BIWEEKLY_ODD'} ruleType
 * @property {{ id: number, roomNumber?: string, building?: string }[]} rooms
 * @property {{ id: number, name?: string, code?: string }} subject
 * @property {{ id: number, firstName?: string, lastName?: string, email?: string }} teacher
 * @property {boolean} isOverride
 * @property {boolean} isCancelled
 * @property {number[]} groupIds
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} PageResponseDto
 * @property {unknown[]} content
 * @property {number} page
 * @property {number} size
 * @property {number} totalElements
 * @property {number} totalPages
 */
