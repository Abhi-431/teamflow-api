import React, { useState } from 'react'
import api from "../services/api"
import { Link,useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [registerType,setRegisterType]=useState('org')
  const [form, setForm]=useState({organisationName: "",
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",})

  const [loading,setLoading]=useState(false)
  const [error, setError]=useState('');

  const handleSubmit=async(e:React.SubmitEvent<HTMLFormElement>)=>{
    e.preventDefault();
    setError('');
         if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    
    try {

      const {confirmPassword,...payload}=form;
      const {data}= await api.post("/users/register-org",payload);
      login(data.accessToken,data.user)
      navigate("/");
    } catch (err) {
       console.error(err);
       if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed");
      } else {
        setError("Something went wrong");
      }    } finally{
      setLoading(false);
    }
  }
  const handleChange=(e:React.ChangeEvent<HTMLInputElement>)=>{
    setForm({...form,[e.target.name]:e.target.value})
  }
  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-300";
  const labelClass = "block text-sm text-gray-600 mb-1";
  const fields: { name: keyof typeof form; label: string; type: string }[] = [
    { name: "organisationName", label: "organisation Name", type: "text" },
    { name: "name", label: "Your Name", type: "text" },
    { name: "username", label: "Username", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone", type: "tel" },
    { name: "password", label: "Password", type: "password" },
    { name: "confirmPassword", label: "Confirm Password", type: "password" },
  ];
  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 px-4' >
      <div className='w-full max-w-md bg-white shadow-lg border border-gray-200 rounded-xl p-8'>
        <h1 className='text-2xl font-semibold text-gray-800 text-center not-first-of-type:mb-6'>
          Register your organisation
        </h1>
        {/*Toggle*/}
        
        <form onSubmit={handleSubmit} className='space-y-4'>
          {fields.map((f)=>(
            <div key={f.name}>
              <label className={labelClass}>{f.label}</label>
              <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              required
              className={inputClass}
              />
            </div>
          ))}
          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-400 hover:bg-sky-500 disabled:opacity-60 text-white py-2 rounded-lg transition"
          >
            {loading ? "Creating..." : "Create organisation"}
          </button>

        </form>
        <p className='text-sm text-gray-600 text-center mt-4'>
          Already have an account?{" "}
          <Link to="/login" className='text-sky-500 hover:underline'>
          Sign In</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
