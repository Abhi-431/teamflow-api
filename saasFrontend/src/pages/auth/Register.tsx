import React from 'react'
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/getErrorMessage';
type FormFields = {
  organisationName: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  avatar: File | null;
  coverImage: File | null;
};
const Register = () => {
  const { registerOrganization ,user,loading} = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<FormFields>({
    organisationName: "",
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    avatar: null,
    coverImage: null,
  })

  const [submitting,setSubmitting]=useState<boolean>(false)
  const [error, setError] = useState('');
  const handleImageChange = (
  e: ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0] || null;

  setForm((prev) => ({
    ...prev,
    [e.target.name]: file,
  }));
};
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    if (!form.avatar) return setError("Please choose a profile picture.");

    setSubmitting(true);
    try {

      const { confirmPassword, ...payload } = form;
      await registerOrganization({organisationName:form.organisationName.trim(),
    name: form.name,
    username: form.username,
    email: form.email.trim(),
    phone: form.phone,
    password:form.password ,
    avatar: form.avatar,
    coverImage: form.coverImage})
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false);
    }
  }
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }
  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-300";
  const labelClass = "block text-sm text-gray-600 mb-1";
 const fields: {
  name: keyof Pick<FormFields,
    "organisationName" | "name" | "username" |
    "email" | "phone" | "password" | "confirmPassword"
  >;
  label: string;
  type: string;
}[] = [
  { name: "organisationName", label: "Organisation Name", type: "text" },
  { name: "name", label: "Full Name", type: "text" },
  { name: "username", label: "Username", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "password", label: "Password", type: "password" },
  { name: "confirmPassword", label: "Confirm Password", type: "password" },
];
  return (
    <div className='min-h-screen  flex items-center justify-center bg-[#080b14] p-4' >
      <div className='w-full max-w-md max-h-[85vh] overflow-y-auto hide-scrollbar
bg-slate-900/90 border border-slate-700/60
rounded-2xl p-6 shadow-2xl'>
        <div className="text-center mb-7">
          <h1 className="text-2xl md:text-3xl font-bold
                         tracking-tight text-white">
            Create your <span className="text-violet-400">workspace</span>
          </h1>

          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            Set up your organisation and start managing your team with Nexora.
          </p>
        </div>
        {/*Toggle*/}

        <form onSubmit={handleSubmit} className='space-y-4 '>
          {fields.map((f) => (
            <div key={f.name}>
              <label className={labelClass}>{f.label}</label>
              <input
                key={f.name}
                type={f.type}
                name={f.name}
                placeholder={f.label}
                value={form[f.name]}
                onChange={handleChange}
              />
            </div>
          ))}
          <div>
            <label className={labelClass}>Profile Avatar</label>
            <input
              type="file"
              name="avatar"
              accept="image/*"
              onChange={handleImageChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Cover image (optional)</label>
            <input type="file" 
            name="coverImage"
             accept="image/*" 
             onChange={handleImageChange} 
             className={inputClass} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white py-2 rounded-lg transition"
          >
            {submitting ? "Creating..." : "Create organisation"}
          </button>

        </form>
        <p className='text-sm text-gray-600 text-center mt-4'>
          Already have an account?{" "}
          <Link to="/login" className='text-violet-500 hover:underline'>
            Sign In</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
