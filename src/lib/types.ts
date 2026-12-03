export type UserRole = "student" | "admin";

export type SessionUser = {
  id: string;
  username: string;
  studentId: string;
  role: UserRole;
};

export type UserRecord = {
  id: string;
  username: string;
  student_id: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type GradeRecord = {
  id: string;
  user_id: string;
  participation_score: number | null;
  quizzes_score: number | null;
  major_exams_score: number | null;
  weighted_score: number | null;
  updated_at: string;
};

export type StudentWithGrades = {
  id: string;
  username: string;
  studentId: string;
  createdAt: string;
  grades: {
    participation: number | null;
    quizzes: number | null;
    majorExams: number | null;
    weighted: number | null;
    updatedAt: string | null;
  };
};

export type GradePayload = {
  participation: number | null;
  quizzes: number | null;
  majorExams: number | null;
  weighted: number | null;
};
