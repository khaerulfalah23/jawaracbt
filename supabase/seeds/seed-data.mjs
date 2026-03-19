import "dotenv/config";
import * as dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.production" || ".env" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
}

const supabase = createClient(url, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const DEFAULT_PASSWORD = process.env.SEED_DEFAULT_PASSWORD || "Password123!";

const teachers = [
  { name: "Aisyah Nadira", email: "teacher1@cbt.local", gender: "Female" },
  { name: "Rizky Pratama", email: "teacher2@cbt.local", gender: "Male" },
  { name: "Salsa Dewi", email: "teacher3@cbt.local", gender: "Female" },
  { name: "Dimas Arjuna", email: "teacher4@cbt.local", gender: "Male" },
  { name: "Nina Lestari", email: "teacher5@cbt.local", gender: "Female" },
  { name: "Bagus Mahendra", email: "teacher6@cbt.local", gender: "Male" },
  { name: "Putri Amelia", email: "teacher7@cbt.local", gender: "Female" },
  { name: "Yoga Wicaksana", email: "teacher8@cbt.local", gender: "Male" },
];

const students = [
  { name: "Bima Hartono", email: "student1@cbt.local", gender: "Male" },
  { name: "Nadia Putri", email: "student2@cbt.local", gender: "Female" },
  { name: "Dion Saputra", email: "student3@cbt.local", gender: "Male" },
  { name: "Rara Anggraini", email: "student4@cbt.local", gender: "Female" },
  { name: "Kevin Wijaya", email: "student5@cbt.local", gender: "Male" },
  { name: "Shinta Larasati", email: "student6@cbt.local", gender: "Female" },
  { name: "Arif Nugroho", email: "student7@cbt.local", gender: "Male" },
  { name: "Citra Lestari", email: "student8@cbt.local", gender: "Female" },
  { name: "Rafi Prakoso", email: "student9@cbt.local", gender: "Male" },
  { name: "Siti Hidayah", email: "student10@cbt.local", gender: "Female" },
  { name: "Naufal Mahesa", email: "student11@cbt.local", gender: "Male" },
  { name: "Alya Maharani", email: "student12@cbt.local", gender: "Female" },
  { name: "Fajar Ramadhan", email: "student13@cbt.local", gender: "Male" },
  { name: "Nadia Kartika", email: "student14@cbt.local", gender: "Female" },
  { name: "Evan Pradipta", email: "student15@cbt.local", gender: "Male" },
  { name: "Dewi Saraswati", email: "student16@cbt.local", gender: "Female" },
  { name: "Galang Surya", email: "student17@cbt.local", gender: "Male" },
  { name: "Maya Saputri", email: "student18@cbt.local", gender: "Female" },
  { name: "Riko Aditya", email: "student19@cbt.local", gender: "Male" },
  { name: "Laila Anisa", email: "student20@cbt.local", gender: "Female" },
];

const topics = [
  { name: "Mathematics", about: "Core mathematics for higher grades." },
  { name: "Science", about: "Physics, chemistry, and biology foundations." },
  { name: "English", about: "Language skills and comprehension." },
  { name: "History", about: "World history and social science." },
  { name: "Computer Studies", about: "Programming and digital literacy." },
  { name: "Economics", about: "Fundamentals of macro and micro economics." },
];

const subjects = [
  {
    name: "Advanced Algebra",
    tagline: "Equations and functions",
    about: "Algebra focus for grade 10.",
    topicName: "Mathematics",
    teacherEmail: "teacher1@cbt.local",
  },
  {
    name: "Geometry Foundations",
    tagline: "Shapes and proofs",
    about: "Geometry fundamentals and reasoning.",
    topicName: "Mathematics",
    teacherEmail: "teacher2@cbt.local",
  },
  {
    name: "Physics Basics",
    tagline: "Motion and energy",
    about: "Introduction to classical mechanics.",
    topicName: "Science",
    teacherEmail: "teacher3@cbt.local",
  },
  {
    name: "Biology Essentials",
    tagline: "Cells and systems",
    about: "Core biological processes and systems.",
    topicName: "Science",
    teacherEmail: "teacher4@cbt.local",
  },
  {
    name: "English Composition",
    tagline: "Writing with clarity",
    about: "Essay writing and grammar practice.",
    topicName: "English",
    teacherEmail: "teacher5@cbt.local",
  },
  {
    name: "Literature Studies",
    tagline: "Reading and analysis",
    about: "Modern literature and critical thinking.",
    topicName: "English",
    teacherEmail: "teacher6@cbt.local",
  },
  {
    name: "Modern History",
    tagline: "World events",
    about: "Global history from the 20th century onward.",
    topicName: "History",
    teacherEmail: "teacher7@cbt.local",
  },
  {
    name: "Civic Studies",
    tagline: "Governance and society",
    about: "Civic duties and public policy basics.",
    topicName: "History",
    teacherEmail: "teacher8@cbt.local",
  },
  {
    name: "Intro to Programming",
    tagline: "Logic and algorithms",
    about: "Foundational programming concepts.",
    topicName: "Computer Studies",
    teacherEmail: "teacher1@cbt.local",
  },
  {
    name: "Web Fundamentals",
    tagline: "HTML, CSS, JS",
    about: "Building blocks of the web.",
    topicName: "Computer Studies",
    teacherEmail: "teacher2@cbt.local",
  },
  {
    name: "Microeconomics",
    tagline: "Markets and demand",
    about: "Supply, demand, and market behavior.",
    topicName: "Economics",
    teacherEmail: "teacher3@cbt.local",
  },
  {
    name: "Macroeconomics",
    tagline: "Growth and policy",
    about: "National income and fiscal policy.",
    topicName: "Economics",
    teacherEmail: "teacher4@cbt.local",
  },
];

const classrooms = [
  { name: "Classroom A", grade: 7 },
  { name: "Classroom B", grade: 8 },
  { name: "Classroom C", grade: 9 },
  { name: "Classroom D", grade: 10 },
  { name: "Classroom E", grade: 11 },
  { name: "Classroom F", grade: 12 },
];

const permissions = [
  { name: "dashboard.view", description: "Access dashboard overview" },
  { name: "subjects.view", description: "View subjects" },
  { name: "subjects.create", description: "Create subjects" },
  { name: "subjects.edit", description: "Edit subjects" },
  { name: "subjects.delete", description: "Delete subjects" },
  { name: "classrooms.view", description: "View classrooms" },
  { name: "classrooms.manage", description: "Manage classrooms" },
  { name: "classrooms.delete", description: "Delete classrooms" },
  { name: "exams.view", description: "View exams" },
  { name: "exams.manage", description: "Manage exams" },
  { name: "exams.take", description: "Take exams" },
  { name: "grades.view", description: "View grades" },
  { name: "reports.view", description: "View reports" },
  { name: "settings.view", description: "View settings" },
  { name: "results.view", description: "View results" },
  { name: "profile.view", description: "View profile" },
];

const rolePermissionMap = {
  manager: [
    "dashboard.view",
    "subjects.view",
    "subjects.create",
    "subjects.edit",
    "subjects.delete",
    "classrooms.view",
    "classrooms.manage",
    "classrooms.delete",
    "exams.view",
    "exams.manage",
    "grades.view",
    "reports.view",
    "settings.view",
  ],
  teacher: [
    "dashboard.view",
    "subjects.view",
    "subjects.edit",
    "classrooms.view",
    "classrooms.manage",
    "exams.view",
    "exams.manage",
    "grades.view",
    "reports.view",
    "settings.view",
  ],
  student: [
    "dashboard.view",
    "classrooms.view",
    "exams.view",
    "exams.take",
    "results.view",
    "profile.view",
    "settings.view",
  ],
};

const resolveRoleId = async (roleName) => {
  const { data: role, error } = await supabase
    .from("roles")
    .select("id")
    .eq("name", roleName)
    .maybeSingle();

  if (error) throw error;
  if (role?.id) return role.id;

  const { data: created, error: createError } = await supabase
    .from("roles")
    .insert({
      name: roleName,
      description: `${roleName} role`,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensurePermission = async (entry) => {
  const { data, error } = await supabase
    .from("permissions")
    .select("id")
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("permissions")
    .insert({
      name: entry.name,
      description: entry.description,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const assignRolePermission = async (roleId, permissionId) => {
  const { error } = await supabase.from("role_permissions").upsert(
    {
      role_id: roleId,
      permission_id: permissionId,
    },
    { onConflict: "role_id,permission_id" },
  );

  if (error) throw error;
};

const listUsersByEmail = async () => {
  const { data, error } = await supabase.auth.admin.listUsers();
  if (error) throw error;
  const map = new Map();
  data.users.forEach((user) => {
    if (user.email) {
      map.set(user.email, user.id);
    }
  });
  return map;
};

const ensureAuthUser = async (entry, userMap) => {
  const existingId = userMap.get(entry.email);
  if (existingId) return existingId;

  const { data, error } = await supabase.auth.admin.createUser({
    email: entry.email,
    password: DEFAULT_PASSWORD,
    email_confirm: true,
    user_metadata: { name: entry.name, gender: entry.gender },
  });

  if (error) throw error;
  const userId = data?.user?.id;
  if (!userId) {
    throw new Error(`Failed to create user for ${entry.email}`);
  }

  userMap.set(entry.email, userId);
  return userId;
};

const ensureProfile = async (entry, userId) => {
  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      email: entry.email,
      name: entry.name,
      gender: entry.gender,
    },
    { onConflict: "id" },
  );

  if (error) throw error;
};

const assignRole = async (userId, roleId) => {
  const { error } = await supabase.from("user_roles").upsert(
    {
      user_id: userId,
      role_id: roleId,
    },
    { onConflict: "user_id,role_id" },
  );

  if (error) throw error;
};

const ensureTopic = async (entry) => {
  const { data, error } = await supabase
    .from("topics")
    .select("id")
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("topics")
    .insert({
      name: entry.name,
      about: entry.about,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureSubject = async (entry, topicId, teacherId) => {
  const { data, error } = await supabase
    .from("subjects")
    .select("id")
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("subjects")
    .insert({
      name: entry.name,
      tagline: entry.tagline,
      about: entry.about,
      topic_id: topicId,
      teacher_id: teacherId,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureClassroom = async (entry) => {
  const { data, error } = await supabase
    .from("class_rooms")
    .select("id")
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("class_rooms")
    .insert({
      name: entry.name,
      grade: entry.grade,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureClassSubject = async (classRoomId, subjectId) => {
  const { data, error } = await supabase
    .from("class_subjects")
    .select("id")
    .eq("class_room_id", classRoomId)
    .eq("subject_id", subjectId)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("class_subjects")
    .insert({
      class_room_id: classRoomId,
      subject_id: subjectId,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureClassStudent = async (classRoomId, studentId) => {
  const { data, error } = await supabase
    .from("class_students")
    .select("id")
    .eq("class_room_id", classRoomId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("class_students")
    .insert({
      class_room_id: classRoomId,
      student_id: studentId,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureSubjectExam = async (subjectId, entry) => {
  const { data, error } = await supabase
    .from("subject_exams")
    .select("id")
    .eq("subject_id", subjectId)
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("subject_exams")
    .insert({
      subject_id: subjectId,
      name: entry.name,
      about: entry.about,
      started_at: entry.startedAt,
      ended_at: entry.endedAt,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureExamQuestion = async (examId, entry) => {
  const { data, error } = await supabase
    .from("exam_questions")
    .select("id")
    .eq("subject_exam_id", examId)
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("exam_questions")
    .insert({
      subject_exam_id: examId,
      name: entry.name,
      type: entry.type,
      points: entry.points,
      timer_seconds: entry.timerSeconds,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureQuestionOption = async (questionId, entry) => {
  const { data, error } = await supabase
    .from("question_options")
    .select("id")
    .eq("exam_question_id", questionId)
    .eq("name", entry.name)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("question_options")
    .insert({
      exam_question_id: questionId,
      name: entry.name,
      is_correct: entry.isCorrect,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureExamAttempt = async (examId, studentId, entry) => {
  const { data, error } = await supabase
    .from("exam_attempts")
    .select("id")
    .eq("subject_exam_id", examId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("exam_attempts")
    .insert({
      subject_exam_id: examId,
      student_id: studentId,
      is_completed: entry.isCompleted,
      total_questions: entry.totalQuestions,
      answered_questions: entry.answeredQuestions,
      completed_at: entry.completedAt,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const ensureQuestionAnswer = async (questionId, studentId, entry) => {
  const { data, error } = await supabase
    .from("question_answers")
    .select("id")
    .eq("exam_question_id", questionId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (error) throw error;
  if (data?.id) return data.id;

  const { data: created, error: createError } = await supabase
    .from("question_answers")
    .insert({
      exam_question_id: questionId,
      student_id: studentId,
      has_passed: entry.hasPassed,
      points_earned: entry.pointsEarned,
    })
    .select("id")
    .single();

  if (createError) throw createError;
  return created.id;
};

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const examTemplates = [
  {
    name: "Midterm Assessment",
    about: "Covers core material up to mid semester.",
    startOffset: -7,
    endOffset: 7,
  },
  {
    name: "Final Assessment",
    about: "Comprehensive final examination.",
    startOffset: -30,
    endOffset: -7,
  },
];

async function main() {
  const userMap = await listUsersByEmail();
  const teacherRoleId = await resolveRoleId("teacher");
  const studentRoleId = await resolveRoleId("student");

  const permissionIds = new Map();
  for (const permission of permissions) {
    const id = await ensurePermission(permission);
    permissionIds.set(permission.name, id);
  }

  for (const [roleName, permissionNames] of Object.entries(rolePermissionMap)) {
    const roleId = await resolveRoleId(roleName);
    for (const permissionName of permissionNames) {
      const permissionId = permissionIds.get(permissionName);
      if (permissionId) {
        await assignRolePermission(roleId, permissionId);
      }
    }
  }

  const teacherIds = new Map();
  for (const teacher of teachers) {
    const userId = await ensureAuthUser(teacher, userMap);
    await ensureProfile(teacher, userId);
    await assignRole(userId, teacherRoleId);
    teacherIds.set(teacher.email, userId);
  }

  const studentIds = new Map();
  for (const student of students) {
    const userId = await ensureAuthUser(student, userMap);
    await ensureProfile(student, userId);
    await assignRole(userId, studentRoleId);
    studentIds.set(student.email, userId);
  }

  const topicIds = new Map();
  for (const topic of topics) {
    const id = await ensureTopic(topic);
    topicIds.set(topic.name, id);
  }

  const subjectIds = [];
  const subjectNames = new Map();
  for (const subject of subjects) {
    const topicId = topicIds.get(subject.topicName);
    const teacherId = teacherIds.get(subject.teacherEmail) || null;
    const id = await ensureSubject(subject, topicId, teacherId);
    subjectIds.push(id);
    subjectNames.set(id, subject.name);
  }

  const classroomIds = [];
  for (const classroom of classrooms) {
    const id = await ensureClassroom(classroom);
    classroomIds.push(id);
  }

  const classroomAssignments = new Map();

  classroomIds.forEach((classroomId, index) => {
    classroomAssignments.set(classroomId, { subjects: [], students: [] });
    const subjectIdA = subjectIds[index % subjectIds.length];
    const subjectIdB = subjectIds[(index + 1) % subjectIds.length];
    const subjectIdC = subjectIds[(index + 2) % subjectIds.length];

    classroomAssignments.get(classroomId).subjects.push(subjectIdA);
    classroomAssignments.get(classroomId).subjects.push(subjectIdB);
    classroomAssignments.get(classroomId).subjects.push(subjectIdC);
  });

  for (const [classroomId, assignment] of classroomAssignments) {
    for (const subjectId of assignment.subjects) {
      await ensureClassSubject(classroomId, subjectId);
    }
  }

  const studentList = Array.from(studentIds.values());
  const studentsPerClassroom = 6;

  classroomIds.forEach((classroomId, index) => {
    const assignment = classroomAssignments.get(classroomId);
    for (let i = 0; i < studentsPerClassroom; i += 1) {
      const studentId =
        studentList[(index * studentsPerClassroom + i) % studentList.length];
      assignment.students.push(studentId);
    }
  });

  for (const [classroomId, assignment] of classroomAssignments) {
    for (const studentId of assignment.students) {
      await ensureClassStudent(classroomId, studentId);
    }
  }

  const subjectToStudents = new Map();
  for (const assignment of classroomAssignments.values()) {
    for (const subjectId of assignment.subjects) {
      if (!subjectToStudents.has(subjectId)) {
        subjectToStudents.set(subjectId, new Set());
      }
      const studentsSet = subjectToStudents.get(subjectId);
      assignment.students.forEach((studentId) => studentsSet.add(studentId));
    }
  }

  for (const subjectId of subjectIds) {
    const subjectName = subjectNames.get(subjectId) ?? "Subject";

    for (const [examIndex, template] of examTemplates.entries()) {
      const examEntry = {
        name: `${subjectName} ${template.name}`,
        about: template.about,
        startedAt: addDays(template.startOffset - examIndex),
        endedAt: addDays(template.endOffset - examIndex),
      };

      const examId = await ensureSubjectExam(subjectId, examEntry);

      const questionTemplates = Array.from({ length: 5 }).map((_, idx) => {
        const isChoice = idx < 3;
        return {
          name: `Question ${idx + 1} (${isChoice ? "MC" : "Essay"})`,
          type: isChoice ? "multiple-choice" : "essay",
          points: isChoice ? 10 : 15,
          timerSeconds: 60 + idx * 30,
        };
      });

      const questions = [];
      for (const question of questionTemplates) {
        const questionId = await ensureExamQuestion(examId, question);
        questions.push({ id: questionId, ...question });

        if (question.type === "multiple-choice") {
          const optionNames = ["A", "B", "C", "D"];
          for (const [optIndex, option] of optionNames.entries()) {
            await ensureQuestionOption(questionId, {
              name: `${option}. Option ${optIndex + 1}`,
              isCorrect: optIndex === 1,
            });
          }
        }
      }

      const subjectStudents = Array.from(
        subjectToStudents.get(subjectId) ?? new Set(),
      );
      const attemptStudents = subjectStudents.slice(0, 6);

      for (const [studentIndex, studentId] of attemptStudents.entries()) {
        const answeredQuestions =
          studentIndex % 3 === 0 ? questions.length - 1 : questions.length;
        const isCompleted = studentIndex % 4 !== 0;

        await ensureExamAttempt(examId, studentId, {
          isCompleted,
          totalQuestions: questions.length,
          answeredQuestions,
          completedAt: isCompleted ? addDays(-2) : null,
        });

        for (const [questionIndex, question] of questions.entries()) {
          if (questionIndex >= answeredQuestions) continue;
          const pointsEarned =
            studentIndex % 2 === 0
              ? question.points
              : Math.max(1, Math.round(question.points * 0.7));
          const hasPassed = pointsEarned >= Math.round(question.points * 0.6);

          await ensureQuestionAnswer(question.id, studentId, {
            hasPassed,
            pointsEarned,
          });
        }
      }
    }
  }

  console.log("Seed data ready.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
