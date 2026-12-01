import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { deleteEmployee, getEmployees, logout, type Employee } from "@/api"

export default function Employees() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [search, setSearch] = useState("")
    const [selected, setSelected] = useState<Employee | null>(null)
    const [message, setMessage] = useState("Loading...")
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        getEmployees()
            .then((data) => { setEmployees(data); setMessage(location.state?.message ?? "") })
            .catch((err) => setMessage(err.message))
    }, [])

    async function handleDelete() {
        if (!selected) return
        try {
            await deleteEmployee(selected.id)
            setEmployees((list) => list.filter((e) => e.id !== selected.id))
            setMessage("Employee deleted successfully")
        } catch (err) {
            setMessage((err as Error).message)
        }
        setSelected(null)
    }

    const filtered = employees.filter((e) =>
        `${e.employeeName} ${e.email} ${e.department}`
            .toLowerCase()
            .includes(search.toLowerCase())
    )

    return (
        <div className="space-y-4 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Employee List</h1>
                <Button variant="outline" onClick={() => { logout(); navigate("/") }}>
                    Logout
                </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <Input className="max-w-sm" placeholder="Search name, email, department"
                    value={search} onChange={(e) => setSearch(e.target.value)} />
                <Button onClick={() => navigate("/employees/add")}>Add Employee</Button>
            </div>

            {message && <p className="text-sm">{message}</p>}

            <Table>
                <TableHeader>
                    <TableRow>
                        {["ID", "Name", "Email", "Mobile", "Department", "Designation",
                            "Joining Date", "Status", "Action"].map((h) => (
                                <TableHead key={h}>{h}</TableHead>
                            ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filtered.map((e) => (
                        <TableRow key={e.id}>
                            <TableCell>{e.id}</TableCell>
                            <TableCell>{e.employeeName}</TableCell>
                            <TableCell>{e.email}</TableCell>
                            <TableCell>{e.mobileNumber}</TableCell>
                            <TableCell>{e.department}</TableCell>
                            <TableCell>{e.designation}</TableCell>
                            <TableCell>{e.joiningDate.slice(0, 10)}</TableCell>
                            <TableCell>Active</TableCell>
                            <TableCell>
                                <Button variant="outline" size="sm" className="mr-2"
                                    onClick={() => navigate(`/employees/view/${e.id}`)}>View</Button>
                                <Button variant="outline" size="sm" className="mr-2"
                                    onClick={() => navigate(`/employees/edit/${e.id}`)}>Edit</Button>
                                <Button variant="destructive" size="sm" onClick={() => setSelected(e)}>
                                    Delete
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <AlertDialog open={selected !== null}
                onOpenChange={(open) => { if (!open) setSelected(null) }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete employee?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {selected?.employeeName} will be removed from the list.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}