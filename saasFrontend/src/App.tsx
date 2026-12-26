import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'; 
import './App.css'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import Home from './pages/Home';
import Logout from './pages/auth/Logout';
function App() {
  return (
  
  <Routes>
    <Route path='/home' element={<Home/>}/>
    <Route path="/login" element={<Login />} />
    <Route path="/logout" element={<Logout />} />
    <Route path="/register" element={<Register/>} />
    <Route
        path="/"
        element={
          
            <Dashboard />
        }
      />
  </Routes>


  )
}

export default App
