"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, Plus, User } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";

export default function BarbersPage() {
    const barbers = useQuery(api.admin.getBarbers);
    const createBarber = useMutation(api.admin.createBarber);
    const updateBarber = useMutation(api.admin.updateBarber);
    const deleteBarber = useMutation(api.admin.deleteBarber);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<Id<"barbers"> | null>(null);
    const [formData, setFormData] = useState({ name: "", specialty: "", imageUrl: "" });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const specialties = formData.specialty.split(",").map(s => s.trim());
            if (editingId) {
                await updateBarber({ id: editingId, name: formData.name, specialty: specialties, imageUrl: formData.imageUrl });
                toast.success("Barbero actualizado");
            } else {
                await createBarber({ name: formData.name, specialty: specialties, imageUrl: formData.imageUrl });
                toast.success("Barbero creado");
            }
            setIsDialogOpen(false);
            setFormData({ name: "", specialty: "", imageUrl: "" });
            setEditingId(null);
        } catch (error) {
            toast.error("Error al guardar");
        }
    };

    const handleEdit = (barber: any) => {
        setFormData({ name: barber.name, specialty: barber.specialty.join(", "), imageUrl: barber.imageUrl || "" });
        setEditingId(barber._id);
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: Id<"barbers">) => {
        if (confirm("¿Estás seguro de eliminar este barbero?")) {
            await deleteBarber({ id });
            toast.success("Barbero eliminado");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[var(--barber-blue)]">Gestión de Barberos</h1>
                <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingId(null); setFormData({ name: "", specialty: "", imageUrl: "" }); } }}>
                    <DialogTrigger asChild>
                        <Button className="bg-[var(--barber-red)] hover:bg-red-700 whitespace-nowrap"><Plus className="w-4 h-4 mr-2" /> Nuevo Barbero</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingId ? "Editar Barbero" : "Nuevo Barbero"}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label>Nombre</Label>
                                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div>
                                <Label>Especialidad (separadas por coma)</Label>
                                <Input value={formData.specialty} onChange={e => setFormData({ ...formData, specialty: e.target.value })} placeholder="Barba, Corte Clásico, Tinte" required />
                            </div>
                            <div>
                                <Label>URL de Imagen (Opcional)</Label>
                                <Input value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} />
                            </div>
                            <Button type="submit" className="w-full bg-[var(--barber-blue)]">Guardar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-white rounded-md shadow border overflow-x-auto">
                <div className="min-w-[450px]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Avatar</TableHead>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Especialidades</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {!barbers ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-4">Cargando...</TableCell></TableRow>
                            ) : barbers.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-4">No hay barberos registrados.</TableCell></TableRow>
                            ) : (
                                barbers.map((barber) => (
                                    <TableRow key={barber._id}>
                                        <TableCell>
                                            {barber.imageUrl ? (
                                                <img src={barber.imageUrl} alt={barber.name} className="w-10 h-10 rounded-full object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center"><User className="w-5 h-5 text-slate-500" /></div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">{barber.name}</TableCell>
                                        <TableCell>{barber.specialty.join(", ")}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(barber)}><Pencil className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => handleDelete(barber._id)}><Trash2 className="w-4 h-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
