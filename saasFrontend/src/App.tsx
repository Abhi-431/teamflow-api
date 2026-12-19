import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'; 
import './App.css'
import Login from './pages/Login'
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
function App() {
  return (
  
  <Routes>
    <Route path='/home' element={<Home/>}/>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register/>} />
    <Route
        path="/"
        element={
          
            <Dashboard children={undefined} />
        }
      />
  </Routes>

  )
}

export default App
