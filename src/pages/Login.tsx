import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, LogIn, Eye, EyeOff } from 'lucide-react';
import { GlassCard } from '../components';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';

interface LoginProps {
  onLogin?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const { login, register, error: authError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!username.trim() || !password.trim()) {
      setLocalError('请填写所有必填项');
      return;
    }

    if (password.length < 6) {
      setLocalError('密码至少需要6位');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password, nickname.trim() || undefined);
      }
      onLogin?.();
    } catch (err: any) {
      setLocalError(err.message || (isLogin ? '登录失败' : '注册失败'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setLocalError(null);
    setUsername('');
    setPassword('');
    setNickname('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f5f5f7]">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/4 w-[600px] h-[600px] bg-[#ff6b35]/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/4 w-[600px] h-[600px] bg-[#007aff]/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            className="w-20 h-20 rounded-3xl bg-[#ff6b35] flex items-center justify-center text-4xl mx-auto mb-4 shadow-xl shadow-[#ff6b35]/30"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 3 }}
          >
            👟
          </motion.div>
          <h1 className="text-3xl font-bold text-[#1d1d1f] mb-2">StepCash</h1>
          <p className="text-[#6e6e73]">让每一步都有价值</p>
        </div>

        <GlassCard className="p-6" glowColor="rgba(255, 107, 53, 0.1)">
          <div className="flex gap-3 mb-6 p-1 bg-[#f5f5f7] rounded-xl">
            <button
              onClick={() => setIsLogin(true)}
              className={clsx(
                'flex-1 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2',
                isLogin
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              )}
            >
              <LogIn className="w-4 h-4" />
              登录
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={clsx(
                'flex-1 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2',
                !isLogin
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              )}
            >
              <UserPlus className="w-4 h-4" />
              注册
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isLogin ? 'login' : 'register'}
              onSubmit={handleSubmit}
              initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {!isLogin && (
                <div>
                  <label className="block text-[#6e6e73] text-sm mb-2">昵称（可选）</label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="请输入昵称"
                    className="w-full px-4 py-3 rounded-xl bg-[#f5f5f7] border border-transparent text-[#1d1d1f] placeholder-[#a1a1a6] focus:outline-none focus:border-[#ff6b35] transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-[#6e6e73] text-sm mb-2">用户名</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full px-4 py-3 rounded-xl bg-[#f5f5f7] border border-transparent text-[#1d1d1f] placeholder-[#a1a1a6] focus:outline-none focus:border-[#ff6b35] transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-[#6e6e73] text-sm mb-2">密码</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="w-full px-4 py-3 rounded-xl bg-[#f5f5f7] border border-transparent text-[#1d1d1f] placeholder-[#a1a1a6] focus:outline-none focus:border-[#ff6b35] transition-colors pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a1a1a6] hover:text-[#6e6e73] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {!isLogin && (
                  <p className="text-[#a1a1a6] text-xs mt-1.5">密码至少需要6位</p>
                )}
              </div>

              <AnimatePresence>
                {(localError || authError) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 rounded-xl bg-[#fff2f2] text-[#ff3b30] text-sm text-center"
                  >
                    {localError || authError}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className={clsx(
                  'w-full py-3.5 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2',
                  isSubmitting
                    ? 'bg-[#f5f5f7] text-[#a1a1a6] cursor-not-allowed'
                    : 'btn-accent'
                )}
                whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                whileTap={!isSubmitting ? { scale: 0.98 } : {}}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    处理中...
                  </>
                ) : isLogin ? (
                  <>
                    <LogIn className="w-5 h-5" />
                    登录
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    注册
                  </>
                )}
              </motion.button>
            </motion.form>
          </AnimatePresence>

          <div className="mt-6 text-center">
            <button
              onClick={toggleMode}
              className="text-[#6e6e73] text-sm hover:text-[#ff6b35] transition-colors"
            >
              {isLogin ? '还没有账号？点击注册' : '已有账号？点击登录'}
            </button>
          </div>
        </GlassCard>

        <p className="text-center text-[#a1a1a6] text-sm mt-6">
          StepCash v1.0.0 · 让每一步都有价值
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
