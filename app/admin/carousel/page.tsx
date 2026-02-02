"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, CheckCircle, XCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function CarouselPage() {
    const images = useQuery(api.admin.getCarouselImages, {});
    const createImage = useMutation(api.admin.createCarouselImage);
    const updateImage = useMutation(api.admin.updateCarouselImage);
    const deleteImage = useMutation(api.admin.deleteCarouselImage);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [formData, setFormData] = useState({ title: "", imageUrl: "", active: true });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createImage({ ...formData });
            toast.success("Imagen agregada");
            setIsDialogOpen(false);
            setFormData({ title: "", imageUrl: "", active: true });
        } catch (error) {
            toast.error("Error al guardar");
        }
    };

    const handleToggleActive = async (image: any) => {
        await updateImage({ id: image._id, active: !image.active, imageUrl: image.imageUrl, title: image.title });
    };

    const handleDelete = async (id: Id<"carousel">) => {
        if (confirm("¿Eliminar esta imagen?")) {
            await deleteImage({ id });
            toast.success("Imagen eliminada");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[var(--barber-blue)]">Gestión del Carrusel</h1>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-[var(--barber-red)] hover:bg-red-700 whitespace-nowrap"><Plus className="w-4 h-4 mr-2" /> Agregar Imagen</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Nueva Imagen para Carrusel</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label>Título (Opcional)</Label>
                                <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div>
                                <Label>URL de la Imagen</Label>
                                <Input value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} placeholder="https://..." required />
                            </div>
                            <Button type="submit" className="w-full bg-[var(--barber-blue)]">Guardar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {!images ? (
                    <div className="col-span-3 text-center py-10">Cargando...</div>
                ) : images.length === 0 ? (
                    <div className="col-span-3 text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">No hay imágenes. Agrega una para empezar.</div>
                ) : (
                    images.map((img) => (
                        <Card key={img._id} className={`overflow-hidden transition-all ${img.active ? 'ring-2 ring-[var(--barber-blue)]' : 'opacity-60 grayscale'}`}>
                            <div className="aspect-video relative">
                                <img src={img.imageUrl} alt={img.title || "Carousel"} className="w-full h-full object-cover" />
                                <div className="absolute top-2 right-2 flex gap-2">
                                    <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full" onClick={() => handleDelete(img._id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold truncate">{img.title || "Sin título"}</p>
                                    <p className="text-xs text-muted-foreground">{img.active ? "Activo" : "Inactivo"}</p>
                                </div>
                                <Switch checked={img.active} onCheckedChange={() => handleToggleActive(img)} />
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
