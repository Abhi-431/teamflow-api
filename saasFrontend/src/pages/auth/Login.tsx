import React from 'react'
import { useState } from 'react';
import axios from 'axios';
import api from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';



const Login = () => {
    const {login}=useAuth();
    const navigate=useNavigate();

    
    const [loginType, setLoginType] = useState<'org' | 'member'>('org');
    const [form, setForm] = useState({ orgName: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const url =
      loginType === 'org' ? '/org/login' : '/customer/login';

    const payload =
      loginType === 'org'
        ? form
        : { email: form.email, password: form.password };

    try {
      const {data}= await api.post("/users/login",{
         email: form.email,
         password: form.password,
      });
      login(data.data.accesstoken,data.data.user);
      navigate(data.data.user.mustChangePassword ? "/set-password" : "/");
    } catch (err) {
  if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Login failed");
      } else {
        setError("Something went wrong");
      }
} finally {
      setLoading(false);
    }
};
    const tabClass = (type:string) =>
    `flex-1 py-2 text-sm font-medium rounded-full transition ${
      loginType === type
        ? 'bg-violet-600 text-white shadow'
        : 'bg-white text-gray-600 hover:bg-violet-50'
    }`;
    const inputClass=
    'w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-300';
  return (
    <div className='min-h-screen flex items-center justify-center bg-[#080b14] px-4'>
    <div className=' w-full max-w-sm min-h-[65vh] bg-gray-900 shadow-lg border-gray-200 rounded-xl p-8'>
        <h1 className='text-2xl font-semibold text-gray-200 text-center mb-6'
        >Welcome back</h1>
        <div className='flex gap-1 p-1 border border-gray-200 rounded-full mb-6'>
            <button
            type='button'
            className={tabClass('org')}
            onClick={() => setLoginType('org')}
            >
            As organisation
            </button>
            <button
            type='button'
            className={tabClass('member')}
             onClick={() => setLoginType('member')}>
                In organisation
            </button>
        </div>
        <form onSubmit={handleSubmit} className='space-y-4'>
            {loginType==='org' &&(
                <div>
                    <label className='block text-sm text-gray-600 mb-1'>
                        Organizaiton Name
                    </label>
                    <input 
                    type="text"
                    name="orgName"
                    value={form.orgName}
                    onChange={handleChange}
                    required
                    className={inputClass} 
                    />
                </div>
            )}
            <div>
                <label className='block text-sm text-gray-600 mb-1'>Email</label>
                <input 
                 type="email"
                 name="email"
                 value={form.email}
                 onChange={handleChange}
                 required
                 className={inputClass} />
            </div>

            <div>
                <label className='block text-sm text-gray-600 mb-1'>Password</label>
                <input 
                type="password" 
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                className={inputClass}/>
            </div>
            {error && <p className='text-sm text-red-600 '>{error}</p>}
            <button
             type='submit'
             disabled={loading}
             className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white py-2 rounded-lg transition">
                 {loading ? 'Signing in...' : 'Sign in'}
            </button>
           
        </form>
         <p className="text-gray-400 flex items-center justify-center text-sm">
  Don't have an account?{" "}
  <Link
    to="/register"
    className="text-violet-400 hover:text-violet-300 font-semibold"
  >
    Register here
  </Link>
</p>
    </div>
    </div>
  )
}

export default Login
