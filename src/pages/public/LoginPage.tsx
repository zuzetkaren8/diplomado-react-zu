import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Alert,
    InputAdornment,
    IconButton
} from "@mui/material";
import { useActionState, useState } from "react";
import { shemaLogin, type LoginFormValues } from "../../models";
import type { ActionState } from "../../interfaces";
import { createInitialState, handleZodError } from "../../helpers/";
import { useAxios, useAuth, useAlert } from "../../hooks";
import { Link, useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";


export type LoginActionState = ActionState<LoginFormValues>;
const initialState = createInitialState<LoginFormValues>();
// const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const LoginPage = () => {
    const axios = useAxios();
    const { login } = useAuth();
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);

    const handleClickShowPassword = () => {
        setShowPassword((prev) => !prev);
    };

    const loginApi = async (
    _: LoginActionState | undefined,
    formData: FormData
    ) => {
        const rawData: LoginFormValues = {
            username: formData.get("username") as string,
            password: formData.get("password") as string,
        };
        try {
            shemaLogin.parse(rawData);
            const response = await axios.post("/login", rawData);
            if (!response?.data?.token)
                throw new Error("No se ha recibido el token de autenticación");
            login(response.data.token, { username: rawData.username });
            navigate('/perfil')
        } catch (error) {
            const err = handleZodError<LoginFormValues>(error, rawData);
            console.log("err", err);
            showAlert(err.message, "error");
            return err;
        };
    };
    const [state, submitAction, isPending] = useActionState(
        loginApi,
        initialState
    );

    return (
        <Container
            maxWidth={false}
            sx={{
                backgroundColor: '#242424',
                width: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <Box
                sx={{
                    maxWidth: "sm",
                    display: "flex",
                    flexDirection: "column",
                    textAlign: "center",
                    justifyContent: "center",
                    height: "100vh",
                }}
            >
                <Paper elevation={3} sx={{ padding: 4 }}>
                    <Typography variant={"h4"} component={"h1"} gutterBottom>
                        Login
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Proyecto Diplomado con React 19
                    </Typography>

                    {/* Alerta */}
                    {Object.keys(state?.errors ?? {}).length !== 0 && (
                        <Alert severity="error">{state?.message}</Alert>
                    )}
                    <Box
                        action={submitAction}
                        component={"form"}
                        sx={{ width: "100%" }}
                    >
                        <TextField
                            name="username"
                            margin="normal"
                            required
                            fullWidth
                            label="Username"
                            autoComplete="username"
                            autoFocus
                            type="text"
                            disabled={isPending}
                            defaultValue={state?.formData?.username}
                            error={!!state?.errors?.username}
                            helperText={state?.errors?.username}
                        />
                        <TextField
                            name="password"
                            margin="normal"
                            required
                            fullWidth
                            label="Password"
                            type={showPassword ? "text" : "password"}
                            disabled={isPending}
                            defaultValue={state?.formData?.password}
                            error={!!state?.errors?.password}
                            helperText={state?.errors?.password}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPassword}
                                            edge="end"
                                        >
                                            {showPassword ? <Visibility /> : <VisibilityOff />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ mt: 3, mb: 2, height: 48 }}
                            disabled={isPending}
                            startIcon={
                                isPending ? (
                                    <CircularProgress size={20} color="inherit" />
                                ) : null
                            }
                        >
                        {isPending ? "Validando..." : "Ingresar"}
                        </Button>
                        <Link to='/userRegister'>Registrar Nuevo usuario</Link>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
};
