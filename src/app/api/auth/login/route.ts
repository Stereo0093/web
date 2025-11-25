import jwt from 'jsonwebtoken';

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Simple hardcoded check - replace with real user validation
    if (username === 'admin' && password === 'password') {
      const token = jwt.sign({ username }, process.env.JWT_SECRET ?? 'secret', { expiresIn: '6h' });
      return new Response(JSON.stringify({ token }), { headers: { 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  catch (err) {
    console.error('POST /api/auth/login error', err);
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
