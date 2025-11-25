import { deleteStudentDb } from '@/db/studentDb';
import { type NextApiRequest } from 'next/types';
import jwt from 'jsonwebtoken';

interface Params {
  params: { id: number };
}

export async function DELETE(req: NextApiRequest, { params }: Params): Promise<Response> {
  try {
    const auth = req.headers?.authorization ?? '';
    const token = auth?.startsWith('Bearer ') ? auth.split(' ')[1] : null;
    if (!token) throw new Error('No token');
    jwt.verify(token, process.env.JWT_SECRET ?? 'secret');
  }
  catch (err) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  const p = await params;
  const studentId = await p.id;
  const deletedStudentId = await deleteStudentDb(studentId);

  return new Response(JSON.stringify({ deletedStudentId }), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
};
