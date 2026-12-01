import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom"
import { getToken } from "@/api"
import EmployeeForm from "@/pages/EmployeeForm"
import Employees from "@/pages/Employees"
import Login from "@/pages/Login"

function Protected() {
  return getToken() ? <Outlet /> : <Navigate to="/" replace />
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<Protected />}>
          <Route path="/employees" element={<Employees />} />
          <Route path="/employees/add" element={<EmployeeForm key="add" mode="add" />} />
          <Route path="/employees/edit/:id" element={<EmployeeForm key="edit" mode="edit" />} />
          <Route path="/employees/view/:id" element={<EmployeeForm key="view" mode="view" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App