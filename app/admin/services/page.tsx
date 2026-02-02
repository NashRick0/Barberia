"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, Plus, Scissors } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export default function ServicesPage() {
    const services = useQuery(api.admin.getServices);
    const createService = useMutation(api.admin.createService);
    const updateService = useMutation(api.admin.updateService);
    const deleteService = useMutation(api.admin.deleteService);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<Id<"services"> | null>(null);
    const [formData, setFormData] = useState({ name: "", price: "", description: "" });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const price = parseFloat(formData.price);
            if (isNaN(price)) return toast.error("El precio debe ser un número");

            if (editingId) {
                await updateService({ id: editingId, name: formData.name, price, description: formData.description });
                toast.success("Servicio actualizado");
            } else {
                await createService({ name: formData.name, price, description: formData.description });
                toast.success("Servicio creado");
            }
            setIsDialogOpen(false);
            setFormData({ name: "", price: "", description: "" });
            setEditingId(null);
        } catch (error) {
            toast.error("Error al guardar");
        }
    };

    const handleEdit = (service: any) => {
        setFormData({ name: service.name, price: service.price.toString(), description: service.description || "" });
        setEditingId(service._id);
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: Id<"services">) => {
        if (confirm("¿Estás seguro de eliminar este servicio?")) {
            await deleteService({ id });
            toast.success("Servicio eliminado");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[var(--barber-blue)]">Gestión de Servicios</h1>
                <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingId(null); setFormData({ name: "", price: "", description: "" }); } }}>
                    <DialogTrigger asChild>
                        <Button className="bg-[var(--barber-red)] hover:bg-red-700 whitespace-nowrap"><Plus className="w-4 h-4 mr-2" /> Nuevo Servicio</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingId ? "Editar Servicio" : "Nuevo Servicio"}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label>Nombre del Servicio</Label>
                                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div>
                                <Label>Precio ($)</Label>
                                <Input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                            </div>
                            <div>
                                <Label>Descripción</Label>
                                <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Detalles del servicio..." />
                            </div>
                            <Button type="submit" className="w-full bg-[var(--barber-blue)]">Guardar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-white rounded-md shadow border overflow-x-auto">
                <div className="min-w-[500px]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Precio</TableHead>
                                <TableHead>Descripción</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {!services ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-4">Cargando...</TableCell></TableRow>
                            ) : services.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-4">No hay servicios registrados.</TableCell></TableRow>
                            ) : (
                                services.map((service) => (
                                    <TableRow key={service._id}>
                                        <TableCell className="font-medium flex items-center gap-2">
                                            <Scissors className="w-4 h-4 text-[var(--barber-red)]" />
                                            {service.name}
                                        </TableCell>
                                        <TableCell>${service.price}</TableCell>
                                        <TableCell className="text-muted-foreground text-sm">{service.description}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}><Pencil className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => handleDelete(service._id)}><Trash2 className="w-4 h-4" /></Button>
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
