import {z} from 'zod';

export const schemaUser = z.object({
    username: z.string().min(3, 'El username es obligatorio'),
    password: z.string().min(6, 'La contraseña es obligatoria'),
    confirmPassword: z.string().min(6, 'La confirmación de la contraseña es obligatoria'),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
});
export const schemaUserStatus = z.object({
  status: z.enum(['active', 'inactive'], 'El estado es obligatorio'),
});

export type UserFormValues = z.infer<typeof schemaUser>;
export type UserStatusValues = z.infer<typeof schemaUserStatus>;
