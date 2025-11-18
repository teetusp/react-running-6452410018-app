import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import CreateMyrun from './pages/CreateMyrun'
import UpdateMyrun from './pages/UpdateMyrun'
import ShowAllMyrun from './pages/ShowAllMyrun'

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/createmyrun" element={<CreateMyrun />} />
          <Route path="/updatemyrun/:id" element={<UpdateMyrun />} />
          <Route path="/showallmyrun" element={<ShowAllMyrun />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}
