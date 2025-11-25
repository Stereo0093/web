import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { deleteStudentApi, getStudentsApi, addStudentApi } from '@/api/studentsApi';
import type StudentInterface from '@/types/StudentInterface';

interface StudentsHookInterface {
  students: StudentInterface[];
  deleteStudentMutate: (studentId: number) => void;
  addStudentMutate?: (student: { firstName: string; lastName: string; middleName: string; groupId: number }) => void;
}

const useStudents = (): StudentsHookInterface => {
  const queryClient = useQueryClient();

  const { data, refetch } = useQuery({
    queryKey: ['students'],
    queryFn: () => getStudentsApi(),
    enabled: true,
  });

  /**
   * Мутация добавления студента
   */
  const addStudentMutate = useMutation({
    mutationFn: async (student: { firstName: string; lastName: string; middleName: string; groupId: number }) => {
      return addStudentApi(student);
    },
    onMutate: async (newStudent) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      const previousStudents = queryClient.getQueryData<StudentInterface[]>(['students']);

      const tempId = Date.now() * -1;
      const tempStudent: StudentInterface = {
        id: tempId,
        firstName: newStudent.firstName,
        lastName: newStudent.lastName,
        middleName: newStudent.middleName,
      } as StudentInterface;

      const updatedStudents = [...(previousStudents ?? []), tempStudent];
      queryClient.setQueryData<StudentInterface[]>(['students'], updatedStudents);

      return { previousStudents, tempId };
    },
    onError: (err, variables, context) => {
      console.log('>>> addStudentMutate err', err);
      if (context?.previousStudents) {
        queryClient.setQueryData<StudentInterface[]>(['students'], context.previousStudents);
      }
    },
    onSuccess: (createdStudent: StudentInterface, variables, context) => {
      // заменяем временный id на реальный
      const current = queryClient.getQueryData<StudentInterface[]>(['students']) ?? [];
      const replaced = current.map((s) => (s.id === context?.tempId ? createdStudent : s));
      // если не найдено, просто добавим
      const exists = replaced.find((s) => s.id === createdStudent.id);
      const newList = exists ? replaced : [...replaced, createdStudent];
      queryClient.setQueryData<StudentInterface[]>(['students'], newList);
    },
  });

  /**
   * Мутация удаления студента
   */
  const deleteStudentMutate = useMutation({
    // вызов API delete
    mutationFn: async (studentId: number) => deleteStudentApi(studentId),
    // оптимистичная мутация (обновляем данные на клиенте до API запроса delete)
    onMutate: async (studentId: number) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      // получаем данные из TanStackQuery
      const previousStudents = queryClient.getQueryData<StudentInterface[]>(['students']);
      let updatedStudents = [...(previousStudents ?? [])];

      if (!updatedStudents) return;

      // помечаем удаляемую запись
      updatedStudents = updatedStudents.map((student: StudentInterface) => ({
        ...student,
        ...(student.id === studentId ? { isDeleted: true } : {}),
      }));
      // обновляем данные в TanStackQuery
      queryClient.setQueryData<StudentInterface[]>(['students'], updatedStudents);

      return { previousStudents, updatedStudents };
    },
    onError: (err, variables, context) => {
      console.log('>>> deleteStudentMutate  err', err);
      queryClient.setQueryData<StudentInterface[]>(['students'], context?.previousStudents);
    },
    // обновляем данные в случаи успешного выполнения mutationFn: async (studentId: number) => deleteStudentApi(studentId),
    onSuccess: async (studentId, variables, { previousStudents }) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      // вариант 1 - запрос всех записей
      // refetch();

      // вариант 2 - удаление конкретной записи
      if (!previousStudents) {
        return;
      }
      const updatedStudents = previousStudents.filter((student: StudentInterface) => student.id !== studentId);
      queryClient.setQueryData<StudentInterface[]>(['students'], updatedStudents);
    },
    // onSettled: (data, error, variables, context) => {
    //   // вызывается после выполнения запроса в случаи удачи или ошибке
    //   console.log('>> deleteStudentMutate onSettled', data, error, variables, context);
    // },
  });

  return {
    students: data ?? [],
    deleteStudentMutate: deleteStudentMutate.mutate,
    addStudentMutate: addStudentMutate.mutate,
  };
};

export default useStudents;
