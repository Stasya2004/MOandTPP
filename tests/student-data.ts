export const FULL_NAME = process.env.STUDENT_NAME;
export const GROUP = process.env.STUDENT_GROUP;

if (!FULL_NAME || !GROUP) {
  throw new Error(
    'Не заданы переменные окружения STUDENT_NAME и STUDENT_GROUP'
  );
}