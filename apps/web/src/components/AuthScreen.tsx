import { useState } from 'react';
import { trpc } from '../trpc.js';

interface AuthScreenProps {
  onAuth: (token: string) => void;
}

export function AuthScreen({ onAuth }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const register = trpc.auth.register.useMutation({
    onSuccess: (data) => onAuth(data.token),
    onError: (e) => setError(e.message),
  });

  const login = trpc.auth.login.useMutation({
    onSuccess: (data) => onAuth(data.token),
    onError: () => setError('بيانات الدخول غير صحيحة'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      register.mutate({ email, password, name: name || 'مستخدم' });
    } else {
      login.mutate({ email, password });
    }
  };

  return (
    <div className="auth-screen">
      <h1>Atlas</h1>
      <p>ثروتك. في ثوانٍ.</p>
      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <input
            placeholder="الاسم"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={register.isPending || login.isPending}>
          {mode === 'register' ? 'إنشاء حساب' : 'تسجيل الدخول'}
        </button>
      </form>
      <button
        type="button"
        className="auth-toggle"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
      >
        {mode === 'login' ? 'ليس لديك حساب؟ سجّل الآن' : 'لديك حساب؟ سجّل الدخول'}
      </button>
    </div>
  );
}
