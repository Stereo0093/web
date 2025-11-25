"use client";

import React from 'react';
import Page from '@/components/layout/Page/Page';
import { META_DESCRIPTION, META_TITLE } from '@/constants/meta';
import { type Metadata } from 'next/types';
import { useForm } from 'react-hook-form';

export const metadata: Metadata = {
  title: `Вход - ${META_TITLE}`,
  description: META_DESCRIPTION,
};

const LoginPage = (): React.ReactNode => {
  const { register, handleSubmit } = useForm<{ username: string; password: string }>();

  const onSubmit = async (data: { username: string; password: string }) => {
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const json = await res.json();
    if (json.token) {
      if (typeof window !== 'undefined') localStorage.setItem('token', json.token);
      alert('Вход выполнен');
    }
    else {
      alert('Ошибка входа');
    }
  };

  return (
    <Page>
      <h1>Вход</h1>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', gap: 8 }}>
        <input {...register('username')} placeholder="Логин" />
        <input {...register('password')} type="password" placeholder="Пароль" />
        <button type="submit">Войти</button>
      </form>
    </Page>
  );
};

export default LoginPage;
