import React, { useState } from 'react';
import {
  User,
  Mail,
  CheckCircle2,
  LogOut,
  Key,
  ShieldCheck,
  X,
  AlertTriangle
} from 'lucide-react';
import { UserProfile } from '../types';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut
} from '../lib/firebase';
import { saveUserProfileToFirestore } from '../services/firebaseSync';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(currentUser?.name || '');
  const [organization, setOrganization] = useState(currentUser?.organization || '');
  const [country, setCountry] = useState(currentUser?.country || 'Chile');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isEmailVerified = auth.currentUser?.emailVerified ?? false;

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const userProfile: UserProfile = {
        id: user.uid,
        email: (user.email || '').toLowerCase(),
        name: user.displayName || user.email?.split('@')[0] || 'Usuario Latam',
        organization: organization.trim() || 'Comunidad Latam AI',
        country: country || 'Chile',
        created_at: new Date().toISOString()
      };

      await saveUserProfileToFirestore(userProfile).catch((err) => {
        console.warn('Advertencia guardando perfil en Firestore:', err);
      });

      onLogin(userProfile);
      onClose();
    } catch (err: any) {
      console.error('Error Google Sign-In:', err);
      setErrorMsg(err.message || 'Falló el inicio de sesión con Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      let fbUser;
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        fbUser = cred.user;
        if (name.trim()) {
          await updateProfile(fbUser, { displayName: name.trim() }).catch(() => {});
        }
        await sendEmailVerification(fbUser).catch(() => {});
        setInfoMsg('Cuenta creada. Te enviamos un correo de verificación para habilitar el registro de modelos en Firestore.');
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        fbUser = cred.user;
      }

      const userProfile: UserProfile = {
        id: fbUser.uid,
        email: (fbUser.email || email.trim()).toLowerCase(),
        name: name.trim() || fbUser.displayName || email.split('@')[0],
        organization: organization.trim() || 'Comunidad Latam AI',
        country,
        created_at: new Date().toISOString()
      };

      await saveUserProfileToFirestore(userProfile).catch((err) => {
        console.warn('Advertencia guardando perfil en Firestore:', err);
      });

      onLogin(userProfile);
      if (authMode === 'login') {
        onClose();
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
        setErrorMsg('El proveedor Correo/Contraseña no está habilitado aún en Firebase Console (Authentication → Sign-in method). Usa "Continuar con Google" para acceso inmediato verificado a costo $0.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErrorMsg('Correo o contraseña incorrectos.');
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg('Este correo ya está registrado. Cambia a "Iniciar Sesión".');
      } else {
        setErrorMsg(err?.message || 'Error al autenticar con Firebase.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setInfoMsg('Correo de verificación reenviado. Revisa tu bandeja y recarga la página tras confirmar.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo reenviar el correo de verificación.');
    }
  };

  const handleLogoutClick = async () => {
    await signOut(auth).catch(() => {});
    onLogout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border-2 border-[#1A1A1A] p-6 max-w-md w-full editorial-shadow flex flex-col space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-[#1A1A1A] hover:bg-[#EFECE8] border border-[#1A1A1A] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="border-b border-[#1A1A1A] pb-4">
          <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Firebase Auth Verificada · Propiedad por UID
          </span>
          <h2 className="text-2xl font-serif italic text-[#1A1A1A] font-bold mt-1">
            {currentUser ? 'Perfil Verificado LMI' : 'Iniciar Sesión / Registro'}
          </h2>
          <p className="text-xs text-gray-600 mt-1">
            Tu sesión está protegida con tokens criptográficos de Firebase Auth para asegurar que solo tú puedas editar o eliminar tus modelos.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            <span>{infoMsg}</span>
          </div>
        )}

        {currentUser ? (
          <div className="space-y-4">
            <div className="bg-[#F9F8F6] p-4 border border-[#1A1A1A] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-500 uppercase text-[10px]">UID Firebase:</span>
                <span className="font-mono text-[10px] text-gray-700 truncate max-w-[180px]">{currentUser.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Correo Registrado:</span>
                <span className="font-mono font-bold text-[#1A1A1A]">{currentUser.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Nombre:</span>
                <span className="font-bold text-[#1A1A1A]">{currentUser.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Organización:</span>
                <span className="text-[#1A1A1A]">{currentUser.organization || 'Comunidad'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-500 uppercase text-[10px]">País:</span>
                <span className="text-[#1A1A1A] font-bold">{currentUser.country || 'Chile'}</span>
              </div>
            </div>

            {auth.currentUser && !isEmailVerified && (
              <div className="p-3 bg-amber-50 border border-amber-400 text-amber-900 text-xs space-y-2">
                <p className="font-bold">Correo pendiente de verificación</p>
                <p className="text-[11px]">Por seguridad, las reglas de Firestore exigen correo verificado para registrar o editar modelos.</p>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="px-3 py-1 bg-[#1A1A1A] text-white text-[10px] font-bold uppercase cursor-pointer"
                >
                  Reenviar Correo de Verificación
                </button>
              </div>
            )}

            {(!auth.currentUser || isEmailVerified) && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Sesión criptográfica activa. Tus modelos y votos quedan ligados de forma exclusiva a tu UID.</span>
              </div>
            )}

            <button
              onClick={handleLogoutClick}
              className="w-full py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs uppercase tracking-wider border border-[#1A1A1A] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 bg-white text-[#1A1A1A] font-bold text-xs uppercase tracking-wider border-2 border-[#1A1A1A] hover:bg-[#EFECE8] hover:shadow-[2px_2px_0px_#1A1A1A] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continuar con Google (Verificado · $0)</span>
            </button>

            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-gray-300 w-full" />
              <span className="bg-white px-2 text-[10px] uppercase font-bold text-gray-500 shrink-0">
                o correo y contraseña (Firebase)
              </span>
            </div>

            <div className="grid grid-cols-2 border border-[#1A1A1A] bg-[#F9F8F6] text-[10px] font-bold uppercase">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setErrorMsg(null); }}
                className={`py-2 cursor-pointer ${authMode === 'login' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]'}`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setErrorMsg(null); }}
                className={`py-2 cursor-pointer ${authMode === 'register' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]'}`}
              >
                Crear Cuenta
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div>
                <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                  Correo Electrónico *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ej. investigador@universidad.cl"
                    className="w-full bg-[#F9F8F6] border border-[#1A1A1A] pl-9 pr-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                  Contraseña (mín. 6 caracteres) *
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full bg-[#F9F8F6] border border-[#1A1A1A] pl-9 pr-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                      Nombre Completo / Alias
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="ej. Dra. María González"
                        className="w-full bg-[#F9F8F6] border border-[#1A1A1A] pl-9 pr-3 py-2 text-[#1A1A1A] text-xs focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                        Organización
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="ej. CENIA / U. de Chile"
                        className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] text-xs focus:outline-none focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                        País Latam
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-bold text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="Chile">Chile 🇨🇱</option>
                        <option value="México">México 🇲🇽</option>
                        <option value="Argentina">Argentina 🇦🇷</option>
                        <option value="Colombia">Colombia 🇨🇴</option>
                        <option value="Perú">Perú 🇵🇪</option>
                        <option value="Brasil">Brasil 🇧🇷</option>
                        <option value="Uruguay">Uruguay 🇺🇾</option>
                        <option value="Ecuador">Ecuador 🇪🇨</option>
                        <option value="Otro">Otro País</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-[#1A1A1A] text-white font-bold text-xs uppercase tracking-widest border border-[#1A1A1A] hover:bg-[#333333] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Key className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Verificando...'
                    : authMode === 'login'
                      ? 'Iniciar Sesión con Correo'
                      : 'Crear Cuenta Verificada'}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
