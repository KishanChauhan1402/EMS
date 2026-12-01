import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { addEmployee, getEmployee, updateEmployee } from "@/api"

const empty = {
  employeeName: "", email: "", mobileNumber: "", department: "",
  designation: "", joiningDate: "", address: "", gender: "", salary: "",
}

const fields: [keyof typeof empty, string, string][] = [
  ["employeeName", "Employee Name *", "text"],
  ["email", "Email *", "email"],
  ["mobileNumber", "Mobile Number *", "tel"],
  ["department", "Department *", "text"],
  ["designation", "Designation *", "text"],
  ["joiningDate", "Joining Date *", "date"],
  ["address", "Address", "text"],
  ["salary", "Salary", "number"],
]

export default function EmployeeForm({ mode }: { mode: "add" | "edit" | "view" }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState("")
  const [loaded, setLoaded] = useState(mode === "add")
  const [saving, setSaving] = useState(false)
  const view = mode === "view"

  useEffect(() => {
    if (mode === "add") return
    getEmployee(Number(id))
      .then((d) => {
        setForm({
          employeeName: d.employeeName, email: d.email,
          mobileNumber: d.mobileNumber, department: d.department,
          designation: d.designation, joiningDate: d.joiningDate.slice(0, 10),
          address: d.address ?? "", gender: d.gender ?? "",
          salary: d.salary?.toString() ?? "",
        })
        setLoaded(true)
      })
      .catch((err) => setError(err.message))
  }, [id, mode])

  function validate() {
    const required = [form.employeeName, form.email, form.mobileNumber,
    form.department, form.designation, form.joiningDate]
    if (required.some((v) => !v.trim())) return "Please fill all required fields"
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Enter a valid email"
    if (!/^[6-9]\d{9}$/.test(form.mobileNumber)) return "Enter a valid 10-digit mobile number"
    if (form.salary && Number(form.salary) <= 0) return "Salary must be positive"
    return ""
  }

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault()
    const problem = validate()
    setError(problem)
    if (problem) return

    const data = {
      ...form,
      address: form.address || null,
      gender: form.gender || null,
      salary: form.salary ? Number(form.salary) : null,
    }
    setSaving(true)
    try {
      if (mode === "add") await addEmployee(data)
      else await updateEmployee(Number(id), data)
      navigate("/employees", {
        state: { message: `Employee ${mode === "add" ? "added" : "updated"} successfully` },
      })
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  const title = { add: "Add Employee", edit: "Edit Employee", view: "Employee Details" }[mode]

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {!loaded && !error && <p>Loading...</p>}

      {loaded && (
        <form id="employee-form" noValidate onSubmit={handleSubmit}
          className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type]) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} type={type} readOnly={view} value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
            </div>
          ))}
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <select id="gender" disabled={view} value={form.gender}
              className="bg-background h-9 w-full rounded-md border px-2 text-sm"
              onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">Select</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        {loaded && !view && (
          <Button type="submit" form="employee-form" disabled={saving}>
            {mode === "add" ? "Save" : "Update"}
          </Button>
        )}
        <Button variant="outline" onClick={() => navigate("/employees")}>Back</Button>
      </div>
    </div>
  )
}