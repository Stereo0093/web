import { getStudentsDb, addStudentDb } from '@/db/studentDb';
import jwt from 'jsonwebtoken';

export async function GET(): Promise<Response> {
  const students = await getStudentsDb();

  return new Response(JSON.stringify(students), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export async function POST(request: Request): Promise<Response> {
  try {
    const auth = request.headers.get('authorization') ?? '';
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : null;
    try {
      if (!token) throw new Error('No token');
      jwt.verify(token, process.env.JWT_SECRET ?? 'secret');
    }
    catch (err) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }

    const body = await request.json();
    // ожидаем { firstName, lastName, middleName, groupId }
    const created = await addStudentDb(body);

    return new Response(JSON.stringify(created), {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
  catch (err) {
    console.error('POST /api/students error', err);
    return new Response(JSON.stringify({ error: 'Ошибка при добавлении студента' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
