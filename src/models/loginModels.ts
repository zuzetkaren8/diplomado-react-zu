import { z } from 'zod';

export const shemaLogin = z.object({
    username: z.string().min(3, 'El nombre de usuario es requerido'),
    password: z.string().min(6, 'La contraseña es requerida'),
});

export type LoginFormValues = z.infer<typeof shemaLogin>;