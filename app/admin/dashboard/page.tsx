"use client";

export const dynamic = "force-dynamic";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { SignOutButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
    const { user } = useUser();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Start and end of selected day
    const dateStart = date ? new Date(date).setHours(0, 0, 0, 0) : 0;
    const dateEnd = date ? new Date(date).setHours(23, 59, 59, 999) : 0;

    const appointments = useQuery(api.appointments.getDailyAppointments, {
        dateStart,
        dateEnd
    });

    const totalDeposit = appointments?.reduce((sum, appt) => sum + (appt.depositPaid || 0), 0) || 0;

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-slate-50 p-3 sm:p-6">
            <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold font-serif text-[var(--barber-blue)]">Panel de Administración</h1>
                        <p className="text-muted-foreground">Bienvenido, {user?.firstName}</p>
                    </div>
                    <SignOutButton>
                        <Button variant="outline">Cerrar Sesión</Button>
                    </SignOutButton>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
                    <Card className="md:col-span-1">
                        <CardHeader>
                            <CardTitle>Filtrar por Fecha</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                locale={es}
                                className="rounded-md border"
                            />
                        </CardContent>
                    </Card>

                    <Card className="md:col-span-3">
                        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <CardTitle className="text-base sm:text-lg">Citas para {date ? format(date, "PPP", { locale: es }) : "..."}</CardTitle>
                            <Badge variant="secondary" className="text-sm sm:text-lg px-3 sm:px-4 py-1 w-fit">
                                Total Recaudado (Anticipos): ${totalDeposit}
                            </Badge>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                            <div className="min-w-[500px]">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Hora</TableHead>
                                            <TableHead>Cliente</TableHead>
                                            <TableHead>Servicio</TableHead>
                                            <TableHead>Barbero</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Restante</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {appointments === undefined ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-10">Cargando...</TableCell>
                                            </TableRow>
                                        ) : appointments.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No hay citas para este día.</TableCell>
                                            </TableRow>
                                        ) : (
                                            appointments.map((appt) => (
                                                <TableRow key={appt._id}>
                                                    <TableCell>{format(appt.date, "HH:mm")}</TableCell>
                                                    <TableCell>
                                                        <div className="font-medium">{appt.customerName}</div>
                                                        <div className="text-xs text-muted-foreground">{appt.customerPhone}</div>
                                                    </TableCell>
                                                    <TableCell>{appt.service}</TableCell>
                                                    <TableCell className="text-sm">
                                                        {/* Fetching barber name would be ideal, but for MVP we might need another query or data embedding.
                               For now, keeping it simple or showing ID.
                               Actually, let's fix this in follow up if needed. 
                            */}
                                                        ID: {appt.barberId.slice(-4)}...
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={appt.status === "paid" ? "default" : "outline"} className={appt.status === "paid" ? "bg-green-600" : ""}>
                                                            {appt.status === "paid" ? "Confirmada" : appt.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        ${appt.totalPrice - appt.depositPaid}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

import { useEffect } from "react";
