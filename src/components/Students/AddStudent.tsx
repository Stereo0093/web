'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import useGroups from '@/hooks/useGroups';
import styles from './AddStudent.module.scss';

interface Props {
  onAdd: (data: { firstName: string; lastName: string; middleName: string; groupId: number }) => void;
}

type FormValues = {
  firstName: string;
  lastName: string;
  middleName: string;
  groupId: number;
};

const AddStudent = ({ onAdd }: Props): React.ReactElement => {
  const { groups } = useGroups();
  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      firstName: '',
      lastName: '',
      middleName: '',
      groupId: groups?.[0]?.id ?? 1,
    },
  });

  const onSubmit = (data: FormValues) => {
    onAdd({ ...data, groupId: Number(data.groupId) });
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.Form}>
      <input className={styles.Input} {...register('lastName', { required: true })} placeholder="Фамилия" />
      <input className={styles.Input} {...register('firstName', { required: true })} placeholder="Имя" />
      <input className={styles.Input} {...register('middleName')} placeholder="Отчество" />
      <select className={styles.Select} {...register('groupId')}>
        {groups.map((g) => (
          <option key={g.id} value={g.id}>{g.name}</option>
        ))}
      </select>
      <button className={styles.Button} type="submit">Добавить</button>
    </form>
  );
};

export default AddStudent;
