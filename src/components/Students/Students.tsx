'use client';

import useStudents from '@/hooks/useStudents';
import useGroups from '@/hooks/useGroups';
import type StudentInterface from '@/types/StudentInterface';
import styles from './Students.module.scss';
import Student from './Student/Student';
import AddStudent from './AddStudent';
import { useMemo, useState } from 'react';

const Students = (): React.ReactElement => {
  const { students, deleteStudentMutate, addStudentMutate } = useStudents();
  const { groups } = useGroups();
  const [selectedGroup, setSelectedGroup] = useState<number | 'all'>('all');

  const onDeleteHandler = (studentId: number): void => {
    if (confirm('Удалить студента?')) {
      deleteStudentMutate(studentId);
    }
  };

  const onAddHandler = (student: { firstName: string; lastName: string; middleName: string; groupId: number }): void => {
    if (addStudentMutate) {
      addStudentMutate(student);
    }
  };

  const grouped = useMemo(() => {
    const map: Record<string, StudentInterface[]> = {};
    students.forEach((s) => {
      const key = String(s.groupId ?? 'ungrouped');
      if (!map[key]) map[key] = [];
      map[key].push(s);
    });
    return map;
  }, [students]);

  return (
    <div className={styles.Students}>
      <div className={styles.TopRow}>
        <AddStudent onAdd={onAddHandler} />
        <div className={styles.Filter}>
          <label>Группа:</label>
          <select value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
            <option value="all">Все</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedGroup === 'all' ? (
        groups.map((g) => (
          <section key={g.id} className={styles.Group}>
            <h2 className={styles.GroupTitle}>{g.name}</h2>
            <div className={styles.GroupList}>
              {(grouped[String(g.id)] ?? []).map((student) => (
                <Student key={student.id} student={student} onDelete={onDeleteHandler} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <section className={styles.Group}>
          <h2 className={styles.GroupTitle}>{groups.find((x) => x.id === selectedGroup)?.name ?? 'Выбранная группа'}</h2>
          <div className={styles.GroupList}>
            {(grouped[String(selectedGroup)] ?? []).map((student) => (
              <Student key={student.id} student={student} onDelete={onDeleteHandler} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Students;
