const API_URL = "https://localhost:7235/api"

export const getToken = () =>
    localStorage.getItem("token") ?? sessionStorage.getItem("token")

export function logout() {
    localStorage.removeItem("token")
    sessionStorage.removeItem("token")
}

export async function login(username: string, password: string, remember: boolean) {
    const res = await fetch(`${API_URL}/Auth/Login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    })

    if (res.status === 401) throw new Error("Invalid username or password")
    if (!res.ok) throw new Error("Login failed. Please try again.")

    const data = await res.json()
    logout()
        ; (remember ? localStorage : sessionStorage).setItem("token", data.token)
}

// token

export type Employee = {
    id: number
    employeeName: string
    email: string
    mobileNumber: string
    department: string
    designation: string
    joiningDate: string
}

async function request(path: string, options: RequestInit = {}) {
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    })

    if (res.status === 401) {
        logout()
        window.location.href = "/"
        throw new Error("Session expired")
    }
    if (!res.ok) throw new Error((await res.text()) || "Request failed")
    return res.json()
}

export const getEmployees = (): Promise<Employee[]> =>
    request("/Employee/GetAllEmployees")

export const deleteEmployee = (id: number) =>
    request(`/Employee/DeleteEmployee/${id}`, { method: "DELETE" })

export type EmployeeInput = {
    employeeName: string
    email: string
    mobileNumber: string
    department: string
    designation: string
    joiningDate: string
    address: string | null
    gender: string | null
    salary: number | null
}

export const getEmployee = (id: number): Promise<Employee & EmployeeInput> =>
    request(`/Employee/GetEmployeeById/${id}`)

export const addEmployee = (data: EmployeeInput) =>
    request("/Employee/AddEmployee", { method: "POST", body: JSON.stringify(data) })

export const updateEmployee = (id: number, data: EmployeeInput) =>
    request(`/Employee/UpdateEmployee/${id}`, { method: "PUT", body: JSON.stringify(data) })