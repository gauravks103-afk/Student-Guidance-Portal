// Re-export authentication and student operations pointing strictly to Java Spring Boot REST API
export {
  registerStudent,
  loginStudent,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from './studentService';
